#!/usr/bin/env bash
# Real installations by public/v4/install.sh, each one on a fresh Ubuntu virtual machine (vm.sh) : the installer runs as
# on a VPS (Docker, swap, the kernel, systemd, the internet), then checks.sh says what it left. One virtual machine per
# scenario, removed after it (AM_E2E_KEEP=1 keeps them : vm.sh ssh e2e-<scenario>).
#
#   bash tests/install/e2e/run.sh [SCENARIO…]          (default caddy options rerun jammy userdata image)
#
#   default   Ubuntu 24.04, 2 cores, 2 GB, nothing set (API Maker's built-in web server in front) : installed, a second
#             run refused, then a reboot
#   caddy     Caddy in front (AM_PROXY=caddy)
#   options   the smallest VPS (1 core, 1 GB) with ufw on : no web server in front, ports of its own, 1 GB of swap, no
#             Oracle client, a name, the passDBEncryptDecrypt of another server
#   rerun     a run where API Maker can not start (its port is taken while the installer works), then the run again :
#             it goes on from there, with the secrets of the first one
#   jammy     Ubuntu 22.04 (bash 5.1, systemd 249, libaio1), nothing set
#   resolute  Ubuntu 26.04 (Linux 7.0), nothing set (not in the default list)
#   userdata  the installer run by cloud-init, from the user data of the server (curl … | bash, as pasted in the box of
#             a cloud ; install.sh served by this computer) : it does not wait for cloud-init, which waits for it
#   image     an image for AWS Marketplace (AM_IMAGE=aws) of a stand-in of API Maker (fake_engine.sh) : nothing of
#             the server in it, then a reboot, as a server made from it boots : its first start makes its secrets, the
#             password of Redis, the first password of the default users, its swap, and starts API Maker ; then a
#             second reboot, where it does not run again
#   image_jammy  the same on Ubuntu 22.04 (systemd 249) (not in the default list)
#
# AM_E2E_PARALLEL=1 : every scenario at once (about 9 GB of memory). AM_E2E_DIR : the folder of vm.sh. AM_E2E_SETTINGS :
# more settings for every run of the installer (ex : AM_PACKAGE=/root/…, AM_VERSION=4.5.0). The output of each
# scenario : $AM_E2E_DIR/logs/<scenario>.log. bash 3.2 runs this file (macOS).
set -uo pipefail
here=$(cd "$(dirname "$0")" && pwd)
site=$(cd "$here/../../.." && pwd)
VM="$here/vm.sh"
DIR=${AM_E2E_DIR:-$HOME/.cache/api-maker-install-e2e}
export AM_E2E_DIR=$DIR
LOGS="$DIR/logs"
mkdir -p "$LOGS"
SETTINGS="AM_IP=10.0.2.15 ${AM_E2E_SETTINGS:-}"

say() { printf '%s [%s] %s\n' "$(date +%T)" "$1" "$2"; }

# boot SCENARIO CPUS MEMORY UBUNTU : a fresh virtual machine, the installer and the checks in /root.
boot() {
    bash "$VM" down "e2e-$1" >/dev/null 2>&1
    bash "$VM" up "e2e-$1" "$2" "$3" 20 "$4" &&
        bash "$VM" put "e2e-$1" /root "$site/public/v4/install.sh" "$here/checks.sh"
}
# on_vm SCENARIO COMMAND : a command as root in its virtual machine.
on_vm() { local scenario=$1; shift; bash "$VM" ssh "e2e-$scenario" "$@" </dev/null; }
# install SCENARIO [SETTINGS…] : the installer with these settings ; its exit code.
install() {
    local scenario=$1
    shift
    say "$scenario" "install.sh with $SETTINGS $*"
    on_vm "$scenario" "env $SETTINGS $* bash /root/install.sh"
}
checks() {
    local scenario=$1 settings=$2
    shift 2
    on_vm "$scenario" "env $SETTINGS $settings bash /root/checks.sh $*"
}
installed_in() { grep -oE 'Installed in [0-9]+ seconds' "$LOGS/$1.log" | tail -n1 | grep -oE '[0-9]+'; }

scenario_default() {
    boot default 2 2048 24.04 || return 1
    install default || return 1
    if grep -q 'Download it : https://apimaker.dev/download' "$LOGS/default.log"; then
        say default "✅ API Maker Launchpad said at the end"
    else
        say default "❌ API Maker Launchpad not said at the end"
        return 1
    fi
    checks default "" installed refused || return 1
    bash "$VM" reboot e2e-default || return 1
    checks default "" rebooted
}

scenario_caddy() {
    boot caddy 2 2048 24.04 || return 1
    install caddy AM_PROXY=caddy || return 1
    checks caddy "AM_PROXY=caddy" installed
}

scenario_options() {
    local settings="AM_PROXY=none AM_API_PORT=5000 AM_PANEL_PORT=5001 AM_REDIS_PORT=6400 AM_SWAP_MB=1024 AM_ORACLE_CLIENT=no AM_SERVER_NAME=box1 AM_PASS_DB_ENCRYPT_DECRYPT=e2e_4567890123456789012345678901"
    boot options 1 1024 24.04 || return 1
    on_vm options 'ufw allow 22/tcp >/dev/null && ufw --force enable >/dev/null && ufw status | head -n1' || return 1
    install options "$settings" || return 1
    checks options "$settings AM_FIREWALL_TEST=1" installed
}

scenario_rerun() {
    boot rerun 2 2048 24.04 || return 1
    # The first run : once its jobs started (the ports were free), another program takes the port of API Maker.
    say rerun "a first run, API Maker's port taken while it works"
    on_vm rerun "env $SETTINGS bash -c '
        bash /root/install.sh >/root/first.out 2>&1 &
        installer=\$!
        until grep -q \"everything at once\" /root/first.out || ! kill -0 \$installer 2>/dev/null; do sleep 0.2; done
        python3 -m http.server 38246 --bind 0.0.0.0 >/dev/null 2>&1 &
        echo \$! >/root/squatter.pid
        wait \$installer
        echo \"the first run : exit \$?\"
        tail -n 12 /root/first.out
        kill \$(cat /root/squatter.pid)'"
    local first state secret_before secret_after
    first=$(on_vm rerun "grep -c 'API Maker 4.*did not start' /root/first.out")
    state=$(on_vm rerun "sed -n 's/^state=//p' /root/config/installer.state")
    secret_before=$(on_vm rerun "grep '^am__passDBEncryptDecrypt=' /root/config/.env")
    if [ "${first:-0}" -lt 1 ] || [ "$state" != installing ]; then
        say rerun "❌ the first run should have stopped with API Maker not answering (state : $state)"
        return 1
    fi
    say rerun "✅ the first run stopped : API Maker did not start, the state is 'installing'"
    install rerun || return 1
    secret_after=$(on_vm rerun "grep '^am__passDBEncryptDecrypt=' /root/config/.env")
    if [ "$secret_after" != "$secret_before" ]; then say rerun "❌ the secrets of the first run were not kept"; return 1; fi
    say rerun "✅ the run again : installed, with the secrets of the first one"
    checks rerun "" installed
}

scenario_jammy() {
    boot jammy 2 2048 22.04 || return 1
    install jammy || return 1
    checks jammy "" installed
}

scenario_resolute() {
    boot resolute 2 2048 26.04 || return 1
    install resolute || return 1
    checks resolute "" installed
}

# userdata PORT : a virtual machine whose user data installs API Maker (curl … | bash) from this computer's PORT.
userdata() {
    local data="$DIR/userdata.$$.sh"
    printf '#!/bin/bash\ncurl -fsSL http://10.0.2.2:%s/install.sh | env %s bash\n' "$1" "$SETTINGS" >"$data"
    bash "$VM" down e2e-userdata >/dev/null 2>&1
    AM_E2E_USER_DATA=$data bash "$VM" up e2e-userdata 2 2048 20 24.04
    local up=$?
    rm -f "$data"
    [ "$up" = 0 ] && bash "$VM" put e2e-userdata /root "$here/checks.sh" || return 1
    say userdata "cloud-init runs the installer : waiting for cloud-init"
    on_vm userdata 'cloud-init status --wait >/dev/null; cloud-init status; cat /var/log/cloud-init-output.log'
    if on_vm userdata 'cloud-init status' | grep -q 'status: done'; then
        say userdata "✅ cloud-init done"
    else
        say userdata "❌ cloud-init did not end well"
        return 1
    fi
    if on_vm userdata 'grep -rqs "cloud-init runs the installer" /root/logs/install/'; then
        say userdata "✅ the installer saw that cloud-init runs it"
    else
        say userdata "❌ the installer did not see that cloud-init runs it"
        return 1
    fi
    if on_vm userdata 'grep -rqs "cloud-init still sets the server up" /root/logs/install/'; then
        say userdata "❌ the installer waited for cloud-init"
        return 1
    fi
    say userdata "✅ no waiting for cloud-init"
    checks userdata "" installed
}

# fake_engine_release : a release of API Maker whose program is the stand-in of fake_engine.sh, after the first lines
# a program has (the byte of this processor where an ELF header says it) ; its archive, in $DIR.
fake_engine_release() {
    local folder="$DIR/image-release" top=api-maker-9.9.9 byte
    case "$(uname -m)" in arm64 | aarch64) byte='\267' ;; *) byte='\076' ;; esac
    rm -rf "$folder"
    mkdir -p "$folder/$top/admin-panel"
    { printf '#!/bin/bash\n#xxxxx'"$byte"'\n'; cat "$here/fake_engine.sh"; } >"$folder/$top/api_maker_be"
    printf '#!/bin/sh\nexit 0\n' >"$folder/$top/am_agent"
    printf '#!/bin/sh\nexit 0\n' >"$folder/$top/am_tools"
    echo 9.9.9 >"$folder/$top/VERSION"
    echo '<html><body><app-root></app-root></body></html>' >"$folder/$top/admin-panel/index.html"
    COPYFILE_DISABLE=1 tar -czf "$DIR/image-release.tar.gz" -C "$folder" "$top" || return 1
    rm -rf "$folder"
    printf '%s' "$DIR/image-release.tar.gz"
}

# image_on SCENARIO UBUNTU : the scenario image, on that Ubuntu.
image_on() {
    local image=$1 release _ back=no
    boot "$image" 2 2048 "$2" || return 1
    release=$(fake_engine_release) || return 1
    bash "$VM" put "e2e-$image" /root "$release" || return 1
    # The image takes away the keys that sign in : the image, its checks and the reboot are one SSH session. A line
    # logged after the image is made must reach no log of the server made from it (checks.sh first_boot).
    say "$image" "AM_IMAGE=aws bash install.sh, the checks of the image, then a reboot"
    on_vm "$image" "env AM_IMAGE=aws AM_PACKAGE=/root/$(basename "$release") bash /root/install.sh && bash /root/checks.sh image
        status=\$?
        logger -t e2e 'e2e : said after the image was made'
        cat /proc/sys/kernel/random/boot_id >/root/boot_id
        systemd-run --on-active=3 --unit=e2e-reboot systemctl reboot >/dev/null 2>&1
        exit \$status" || return 1
    # Back once cloud-init, which sets the server up as a new one, gave it the key of the tests again.
    sleep 10
    for _ in $(seq 1 100); do
        if on_vm "$image" '[ "$(cat /root/boot_id)" != "$(cat /proc/sys/kernel/random/boot_id)" ]' 2>/dev/null; then back=yes; break; fi
        sleep 3
    done
    if [ "$back" != yes ]; then say "$image" "❌ the server made from the image did not come back (SSH : the key cloud-init gives)"; return 1; fi
    say "$image" "✅ rebooted : signed in with the key cloud-init gave the server again"
    checks "$image" "" first_boot || return 1
    on_vm "$image" 'journalctl -u api_maker_first_boot --no-pager -o cat | tail -n 40'
    if grep -aq "Installed in" "$DIR/vms/e2e-$image/console.log"; then
        say "$image" "✅ the first start said what it did on the console of the server (the system log of EC2)"
    else
        say "$image" "❌ the first start said nothing on the console of the server"
        return 1
    fi
    on_vm "$image" 'sha256sum /root/config/.env | cut -c1-64 >/root/env.sha256' || return 1
    bash "$VM" reboot "e2e-$image" || return 1
    checks "$image" "" again
}

scenario_image() { image_on image 24.04; }
scenario_image_jammy() { image_on image_jammy 22.04; }

# (10.0.2.2 in a virtual machine : 127.0.0.1 of this computer)
scenario_userdata() {
    local port server status
    for port in $(seq 8900 8999); do
        (exec 3<>"/dev/tcp/127.0.0.1/$port") 2>/dev/null || break
    done
    python3 -m http.server "$port" --bind 127.0.0.1 --directory "$site/public/v4" >/dev/null 2>&1 &
    server=$!
    userdata "$port"
    status=$?
    kill "$server" 2>/dev/null
    wait "$server" 2>/dev/null
    return "$status"
}

# run SCENARIO : its output in its log, its virtual machine removed after it ; prints its result.
run() {
    local scenario=$1 started status
    started=$(date +%s)
    "scenario_$scenario" >"$LOGS/$scenario.log" 2>&1
    status=$?
    [ "${AM_E2E_KEEP:-}" = 1 ] || bash "$VM" down "e2e-$scenario" >/dev/null 2>&1
    if [ "$status" = 0 ]; then
        printf '✅ %-10s passed in %s s (the installer : %s s)\n' "$scenario" "$(($(date +%s) - started))" "$(installed_in "$scenario")"
    else
        printf '❌ %-10s failed after %s s : %s\n' "$scenario" "$(($(date +%s) - started))" "$LOGS/$scenario.log"
        grep -E '❌' "$LOGS/$scenario.log" | head -n 10 | sed 's/^/     /'
    fi
    return "$status"
}

scenarios=("$@")
[ "$#" -gt 0 ] || scenarios=(default caddy options rerun jammy userdata image)
failed=0
if [ "${AM_E2E_PARALLEL:-}" = 1 ]; then
    pids=()
    for scenario in "${scenarios[@]}"; do
        run "$scenario" &
        pids+=($!)
    done
    for pid in "${pids[@]}"; do wait "$pid" || failed=$((failed + 1)); done
else
    for scenario in "${scenarios[@]}"; do run "$scenario" || failed=$((failed + 1)); done
fi
echo "${#scenarios[@]} scenario(s), $failed failed. Their output : $LOGS"
exit "$failed"
