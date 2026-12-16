#!/usr/bin/env bash
# What a run of the installer left on a server : run as root in a virtual machine of the tests (run.sh), with the
# settings of that run in the environment (AM_…). One line per check ; the exit code is the number of checks failed.
#
#   bash checks.sh installed     everything an installation is made of, and that it answers
#   bash checks.sh rebooted      what has to come back by itself after a reboot
#   bash checks.sh refused       a second run is refused, and changes nothing
#   bash checks.sh image         an image (AM_IMAGE=aws) : API Maker ready, nothing of this server in it
#   bash checks.sh first_boot    the first start of a server made from an image : what is its own, made, and it answers
#   bash checks.sh again         a reboot after the first start : it does not run again
set -uo pipefail

FAILED=0
PASSED=0
ok() { PASSED=$((PASSED + 1)); printf '  ✅ %s\n' "$1"; }
ko() { FAILED=$((FAILED + 1)); printf '  ❌ %s\n' "$1"; [ -n "${2:-}" ] && printf '%s\n' "$2" | sed 's/^/       /'; return 0; }
check() { local what=$1; shift; if "$@" >/dev/null 2>&1; then ok "$what"; else ko "$what" "$("$@" 2>&1 | tail -n 5)"; fi; }
equal() { if [ "$2" = "$3" ]; then ok "$1"; else ko "$1" "got      : $2"$'\n'"expected : $3"; fi; }
has() { if [[ "$2" == *"$3"* ]]; then ok "$1"; else ko "$1" "$(printf '%s' "$2" | tail -n 5)"$'\n'"has no : $3"; fi; }
at_least() { if [[ "$2" =~ ^[0-9]+$ ]] && [ "$2" -ge "$3" ]; then ok "$1 ($2)"; else ko "$1" "got $2, expected $3 or more"; fi; }

PROXY=${AM_PROXY:-builtin}
API_PORT=${AM_API_PORT:-38246}
PANEL_PORT=${AM_PANEL_PORT:-4626}
REDIS_PORT=${AM_REDIS_PORT:-7479}
CONFIG=/root/config
ENV_FILE=$CONFIG/.env
setting() { sed -nE "s/^$1=\"?([^\"#]*[^\" #])\"?.*/\\1/p" "$ENV_FILE" | head -n1; }
swap_wanted() {
    if [ -n "${AM_SWAP_MB:-}" ]; then echo "$AM_SWAP_MB"; return; fi
    local mb=$(($(nproc) * 2000))
    [ "$mb" -le 16384 ] || mb=16384
    echo "$mb"
}
# reserved PORT LIST : PORT is in LIST, as the kernel says it (4626,7479,8080-8081,38246).
reserved() {
    local port=$1 part
    for part in ${2//,/ }; do
        case "$part" in
            *-*) if [ "$port" -ge "${part%-*}" ] && [ "$port" -le "${part#*-}" ]; then return 0; fi ;;
            *) if [ "$port" = "$part" ]; then return 0; fi ;;
        esac
    done
    return 1
}
redis_password() { sed -nE 's/.*pass: *"([A-Za-z0-9_]+)".*/\1/p' <<<"$(sed -n "s/^am__redisInternal='\(.*\)'$/\1/p" "$ENV_FILE")" | head -n1; }
# docker0 : the address of the server on Docker's network, where the sandboxes of API Maker reach it.
docker0() { ip -4 -o addr show dev docker0 | awk '$3 == "inet" { sub(/\/.*/, "", $4); print $4; exit }'; }

answers() {
    echo "API Maker answers"
    equal "the APIs : /ping on port $API_PORT" "$(curl -fsS --max-time 5 "http://127.0.0.1:$API_PORT/ping" 2>&1)" '{"ping":"pong"}'
    has "the admin panel on port $PANEL_PORT" "$(curl -fsS --max-time 5 "http://127.0.0.1:$PANEL_PORT/" 2>&1)" '<html'
    if [ "$PROXY" != none ] && [ "${AM_SSL:-no}" = no ] && [ -z "${AM_API_DOMAIN:-}" ]; then
        has "  through $PROXY : the admin panel on port 80" "$(curl -fsS --max-time 5 http://127.0.0.1/ 2>&1)" '<html'
        equal "  the APIs on port 8080" "$(curl -fsS --max-time 5 http://127.0.0.1:8080/ping 2>&1)" '{"ping":"pong"}'
        equal "  the web sockets on port 8081" "$(curl -fsS --max-time 5 http://127.0.0.1:8081/ping 2>&1)" '{"ping":"pong"}'
    fi
    local password
    password=$(redis_password)
    equal "Redis answers with its password" "$(REDISCLI_AUTH=$password docker exec -e REDISCLI_AUTH redis_api_maker redis-cli --no-auth-warning -h 127.0.0.1 -p "$REDIS_PORT" PING 2>&1 | tr -d '\r')" PONG
    has "  and nothing without it" "$(docker exec redis_api_maker redis-cli -h 127.0.0.1 -p "$REDIS_PORT" PING 2>&1)" NOAUTH
    local listening bridge
    listening=$(ss -ltnH "( sport = :$REDIS_PORT )")
    bridge=$(docker0)
    has "  on 127.0.0.1" "$listening" "127.0.0.1:$REDIS_PORT"
    has "  on docker0 ($bridge), for the sandboxes" "$listening" "$bridge:$REDIS_PORT"
    if [[ "$listening" == *"0.0.0.0:$REDIS_PORT"* || "$listening" == *"*:$REDIS_PORT"* ]]; then ko "  not on every address" "$listening"; else ok "  not on every address"; fi
    # What a sandbox of API Maker does : a container of Docker's network asks it (through ufw, when it is on).
    equal "  a container of docker0 reaches it, as a sandbox does" "$(timeout 20 docker run --rm --network bridge -e REDISCLI_AUTH="$password" redis:7.4-alpine \
        timeout 10 redis-cli --no-auth-warning -h "$bridge" -p "$REDIS_PORT" PING 2>&1 | tr -d '\r')" PONG
}

swap_and_kernel() {
    echo "Swap and kernel"
    local wanted swaps
    wanted=$(swap_wanted)
    swaps=$(cat /proc/swaps)
    if [ "$wanted" = 0 ]; then
        if [[ "$swaps" == *"/var/swap.img"* ]]; then ko "AM_SWAP_MB=0 : no swap file" "$swaps"; else ok "AM_SWAP_MB=0 : no swap file"; fi
    else
        equal "the swap file : $wanted MB" "$(awk '$1 == "/var/swap.img" { printf "%d", $3 / 1024 + 0.5 }' /proc/swaps)" "$wanted"
        equal "  in /etc/fstab, once" "$(grep -c '^/var/swap.img none swap sw 0 0$' /etc/fstab)" 1
        equal "  readable by root only" "$(stat -c %a /var/swap.img)" 600
    fi
    equal "swappiness 10" "$(sysctl -n vm.swappiness)" 10
    equal "overcommit for Redis" "$(sysctl -n vm.overcommit_memory)" 1
    at_least "a queue of 16384 connections" "$(sysctl -n net.core.somaxconn)" 16384
    at_least "  SYN backlog" "$(sysctl -n net.ipv4.tcp_max_syn_backlog)" 16384
    # (MemTotal moves by a few hundred kB from one boot to the next)
    at_least "tracked connections : 256 a MB of memory" "$(sysctl -n net.netfilter.nf_conntrack_max)" "$(awk '/^MemTotal:/ { m = (int($2 / 1024) - 2) * 256; print (m < 131072 ? 131072 : m) }' /proc/meminfo)"
    equal "  a closed one kept 30 seconds" "$(sysctl -n net.netfilter.nf_conntrack_tcp_timeout_time_wait)" 30
    at_least "open files a process may have" "$(sysctl -n fs.nr_open)" 2097152
    at_least "the queue of the network card" "$(sysctl -n net.core.netdev_max_backlog)" 16384
    equal "the ports of the connections out : 32768 to 65535" "$(sysctl -n net.ipv4.ip_local_port_range | tr -s ' \t' ' ')" "32768 65535"
    local kept port
    kept=$(sysctl -n net.ipv4.ip_local_reserved_ports)
    for port in "$API_PORT" "$PANEL_PORT" "$REDIS_PORT"; do
        if reserved "$port" "$kept"; then ok "  never port $port (API Maker, its admin panel, Redis)"; else ko "  never port $port" "$kept"; fi
    done
    equal "a connection whose client is gone : 15 seconds" "$(sysctl -n net.ipv4.tcp_fin_timeout)" 15
    equal "the ports of the connections out used again" "$(sysctl -n net.ipv4.tcp_tw_reuse)" 1
    equal "a quiet web socket at full speed at once" "$(sysctl -n net.ipv4.tcp_slow_start_after_idle)" 0
    check "the table is loaded at boot" grep -qx nf_conntrack /etc/modules-load.d/api-maker.conf
    check "  with its index" grep -q '^options nf_conntrack hashsize=' /etc/modprobe.d/api-maker.conf
}

installed() {
    echo "The installation"
    equal "the installer says it is installed" "$(sed -n 's/^state=//p' $CONFIG/installer.state)" installed
    [ -n "${EXPECT_VERSION:-}" ] && equal "  version $EXPECT_VERSION" "$(sed -n 's/^version=//p' $CONFIG/installer.state)" "$EXPECT_VERSION"
    local current version
    current=$(readlink -f /root/projects/api_maker/current)
    version=$(basename "$current")
    equal "current : a version in releases/" "$(dirname "$current")" /root/projects/api_maker/releases
    equal "  the program says its version" "$("$current/api_maker_be" --version)" "api_maker_be $version"
    check "  am_agent and am_tools run" test -x "$current/am_agent" -a -x "$current/am_tools"
    check "  its admin panel" test -f "$current/admin-panel/index.html"
    for unit in api_maker_be docker; do
        equal "$unit : active, at boot" "$(systemctl is-active $unit) $(systemctl is-enabled $unit)" "active enabled"
    done
    equal "the rotation of the log : its timer" "$(systemctl is-active api_maker_logrotate.timer) $(systemctl is-enabled api_maker_logrotate.timer)" "active enabled"
    local unit_file
    unit_file=$(cat /etc/systemd/system/api_maker_be.service)
    has "the service starts current/api_maker_be" "$unit_file" "ExecStart=/root/projects/api_maker/current/api_maker_be --appRoot=/root/projects/api_maker --envPath=/root/config/.env"
    at_least "  with its open files" "$(systemctl show -p LimitNOFILE --value api_maker_be)" 1048576
    equal "  as many threads and processes as the kernel allows" "$(systemctl show -p TasksMax --value api_maker_be)" infinity

    echo "The settings"
    equal ".env : root only" "$(stat -c %a $ENV_FILE)" 600
    equal "the data : SQLite" "$(setting am__dataStore)" "sqlite:/root/api_maker_data/api_maker.db"
    check "  which API Maker made" test -s /root/api_maker_data/api_maker.db
    equal "  in a folder of root only" "$(stat -c %a /root/api_maker_data)" 700
    equal "the port of the APIs" "$(setting am__port)" "$API_PORT"
    equal "the port of the admin panel" "$(setting am__adminPanel__port)" "$PANEL_PORT"
    has "Redis : 127.0.0.1, its port" "$(grep '^am__redisInternal=' $ENV_FILE)" "port:$REDIS_PORT, host:\"127.0.0.1\""
    equal "passDBEncryptDecrypt : 32 characters" "$(setting am__passDBEncryptDecrypt | tr -d '\n' | wc -c)" 32
    equal "passJWT : 32 characters" "$(setting am__passJWT | tr -d '\n' | wc -c)" 32
    at_least "passCommunication : 20 characters" "$(setting am__passCommunication | tr -d '\n' | wc -c)" 20
    [ -n "${AM_PASS_DB_ENCRYPT_DECRYPT:-}" ] && equal "  the passDBEncryptDecrypt given" "$(setting am__passDBEncryptDecrypt)" "$AM_PASS_DB_ENCRYPT_DECRYPT"
    equal "the name of the server" "$(setting am__serverName)" "${AM_SERVER_NAME:-primary}"
    local address
    case "$PROXY" in
        none) address="http://${AM_IP:-10.0.2.15}:$API_PORT" ;;
        *) address="http://${AM_IP:-10.0.2.15}:8080" ;;
    esac
    [ "${AM_SSL:-}" = ip ] && address="https://${AM_IP:-10.0.2.15}"
    equal "where the admin panel reaches API Maker (BE_HOST_PORT)" "$(setting BE_HOST_PORT)" "$address"

    echo "Docker and Redis"
    equal "Docker : logs rotated, containers kept through its restarts" "$(docker info --format '{{.LoggingDriver}} {{.LiveRestoreEnabled}}')" "json-file true"
    equal "  daemon.json" "$(jq -c . /etc/docker/daemon.json)" '{"live-restore":true,"log-driver":"json-file","log-opts":{"max-file":"3","max-size":"10m"}}'
    check "  docker compose" docker compose version
    equal "Redis : the network of the server, always restarted" "$(docker inspect -f '{{.HostConfig.NetworkMode}} {{.HostConfig.RestartPolicy.Name}} {{.State.Running}}' redis_api_maker)" "host always true"
    equal "  no health check" "$(docker inspect -f '{{.Config.Healthcheck}}' redis_api_maker)" "<nil>"
    equal "  its compose file : root only" "$(stat -c %a $CONFIG/redis_api_maker.yml)" 600
    has "  ufw lets the sandboxes (docker0) reach it, on or off" "$(ufw show added)" "ufw allow in on docker0 to any port $REDIS_PORT proto tcp"

    echo "In front of API Maker : $PROXY"
    case "$PROXY" in
        caddy)
            equal "Caddy : active, at boot" "$(systemctl is-active caddy) $(systemctl is-enabled caddy)" "active enabled"
            check "  its Caddyfile is valid" caddy validate --config $CONFIG/Caddyfile --adapter caddyfile
            at_least "  its open files" "$(systemctl show -p LimitNOFILE --value caddy)" 1048576
            ;;
        builtin)
            if command -v caddy >/dev/null; then ko "no Caddy" "$(command -v caddy)"; else ok "no Caddy"; fi
            equal "edge.json : on, the installer's" "$(jq -r '"\(.enabled) \(.managedBy)"' $CONFIG/edge/edge.json)" "true installer"
            equal "  applied by API Maker" "$(jq -r .appliedRevision $CONFIG/edge/edge.status.json)" "$(jq -r .revision $CONFIG/edge/edge.json)"
            equal "  every port listening" "$(jq -r '[.listeners[] | select(.state != "listening")] | length' $CONFIG/edge/edge.status.json)" 0
            ;;
        none)
            if command -v caddy >/dev/null; then ko "no Caddy" "$(command -v caddy)"; else ok "no Caddy"; fi
            if [ -n "$(ss -ltnH '( sport = :80 )')" ]; then ko "port 80 left free" "$(ss -ltnpH '( sport = :80 )')"; else ok "port 80 left free"; fi
            ;;
    esac

    echo "Oracle Instant Client"
    if [ "${AM_ORACLE_CLIENT:-yes}" = no ]; then
        if [ -e /opt/oracle/instantclient ]; then ko "AM_ORACLE_CLIENT=no : not installed"; else ok "AM_ORACLE_CLIENT=no : not installed"; fi
    else
        check "its libraries" compgen -G '/opt/oracle/instantclient/libclntsh.so*'
        local missing
        missing=$(ldd /opt/oracle/instantclient/libclntsh.so 2>&1 | grep 'not found' || true)
        if [ -z "$missing" ]; then ok "  they find everything they load (libaio too)"; else ko "  they find everything they load" "$missing"; fi
        check "  on the path of the libraries" grep -qx /opt/oracle/instantclient /etc/ld.so.conf.d/oracle-instantclient.conf
    fi

    if [ "${AM_FIREWALL_TEST:-}" = 1 ]; then
        echo "ufw"
        local rules
        rules=$(ufw status)
        case "$PROXY" in
            none) for port in "$API_PORT" "$PANEL_PORT"; do has "port $port allowed" "$rules" "$port/tcp"; done ;;
            *) for port in 80 443 8080 8081; do has "port $port allowed" "$rules" "$port/tcp"; done ;;
        esac
        has "Redis : the containers of docker0 (the sandboxes)" "$rules" "$REDIS_PORT/tcp on docker0"
        if grep -Eq "^$REDIS_PORT/tcp( \(v6\))? +(ALLOW|LIMIT)" <<<"$rules"; then ko "  nobody else" "$rules"; else ok "  nobody else"; fi
    fi

    swap_and_kernel
    answers
    echo "The logs of the installer"
    local run
    run=$(ls -1d /root/logs/install/20*/ | tail -n1)
    check "  a folder per run, root only" test "$(stat -c %a "$run")" = 700
    check "  the log of each job" test -f "$run/packages.log" -a -f "$run/docker.log" -a -f "$run/release.log" -a -f "$run/redis.log"
    if [ -e /var/cache/apt/api-maker-docker ]; then ko "  the folder of the packages of Docker : gone"; else ok "  the folder of the packages of Docker : gone"; fi
    if grep -q unsandboxed "$run/docker.log" 2>/dev/null; then ko "  apt downloaded Docker in its sandbox" "$(grep unsandboxed "$run/docker.log")"; else ok "  apt downloaded Docker in its sandbox"; fi
}

rebooted() {
    echo "After a reboot"
    local _
    for _ in $(seq 1 60); do curl -fsS -o /dev/null --max-time 3 "http://127.0.0.1:$API_PORT/ping" && break; sleep 2; done
    for unit in api_maker_be docker; do equal "$unit runs again" "$(systemctl is-active $unit)" active; done
    [ "$PROXY" = caddy ] && equal "caddy runs again" "$(systemctl is-active caddy)" active
    equal "Redis runs again" "$(docker inspect -f '{{.State.Running}}' redis_api_maker)" true
    swap_and_kernel
    answers
}

refused() {
    echo "A second run"
    local before after out status=0
    before=$(sha256sum $ENV_FILE /etc/systemd/system/api_maker_be.service $CONFIG/installer.state | sha256sum)
    out=$(bash /root/install.sh 2>&1) || status=$?
    after=$(sha256sum $ENV_FILE /etc/systemd/system/api_maker_be.service $CONFIG/installer.state | sha256sum)
    equal "is refused" "$status" 1
    has "  says why" "$out" "is installed on this server already"
    equal "  changes nothing" "$after" "$before"
    equal "  API Maker runs on" "$(systemctl is-active api_maker_be)" active
}

absent() { if [ -e "$2" ]; then ko "$1" "$(ls -ld "$2")"; else ok "$1"; fi; }

image() {
    echo "The image (AM_IMAGE=aws)"
    equal "the state : image, of AWS" "$(sed -n 's/^state=//p; s/^image=//p' $CONFIG/installer.state | tr '\n' ' ')" "image aws "
    equal "license.txt : AWS Marketplace" "$(head -n1 /root/projects/api_maker/license.txt)" ____aws_marketplace____
    check "API Maker ready : current" test -x /root/projects/api_maker/current/api_maker_be
    absent "  no settings, so no secret" $ENV_FILE
    absent "  no default users, so no password" $CONFIG/default-users.json
    absent "  no service of API Maker (its first start writes its data, its trial, its users)" /etc/systemd/system/api_maker_be.service
    equal "  no data" "$(ls -A /root/api_maker_data | wc -l)" 0
    if docker container inspect redis_api_maker >/dev/null 2>&1; then ko "Redis : no container (no password)"; else ok "Redis : no container (no password)"; fi
    check "  its image is there" docker image inspect redis:7.4-alpine
    absent "no swap file (each server gets its own)" /var/swap.img
    absent "no settings of the kernel (each server gets its own)" /etc/sysctl.d/90-api-maker.conf
    equal "the service of the first start : enabled, not run" "$(systemctl is-enabled api_maker_first_boot) $(systemctl is-active api_maker_first_boot)" "enabled inactive"
    equal "  what systemd says of it : nothing" "$(systemd-analyze verify /etc/systemd/system/api_maker_first_boot.service 2>&1 | grep -i api_maker_first_boot || true)" ""
    absent "the keys that signed in : root's" /root/.ssh/authorized_keys
    equal "  every other one" "$(ls /home/*/.ssh/authorized_keys 2>/dev/null | wc -l)" 0
    equal "the SSH host keys" "$(ls /etc/ssh/ssh_host_* 2>/dev/null | wc -l)" 0
    equal "the machine ID : empty" "$(stat -c %s /etc/machine-id)" 0
    absent "what cloud-init knew" /var/lib/cloud/instance
    absent "the logs of the installer" /root/logs/install
    equal "root : no password" "$(passwd -S root | awk '{ print $2 }')" L
    absent "the logs of cloud-init" /var/log/cloud-init.log
    # (until the image is made, nothing more reaches the files of /var/log : rsyslog is stopped, the journal in memory)
    local logged
    logged=$(find /var/log -path /var/log/journal -prune -o -type f -printf '%s\n' | awk '{ s += $1 } END { printf "%d", s / 1024 }')
    if [ "$logged" -lt 64 ]; then ok "the logs of the system : emptied ($logged KB since)"; else ko "the logs of the system : emptied" "$logged KB"; fi
    equal "the journal on disk : nothing of this server (no folder of any machine ID)" "$(ls -A /var/log/journal | wc -l)" 0
    check "  its folder stays (each server made from the image keeps its journal on disk)" test -d /var/log/journal
    if systemctl cat rsyslog.service >/dev/null 2>&1; then
        equal "  rsyslog : stopped until the image is made" "$(systemctl is-active rsyslog.service)" inactive
    fi
}

first_boot() {
    echo "The first start of a server made from the image"
    local _ state
    for _ in $(seq 1 150); do
        state=$(systemctl show -p ActiveState --value api_maker_first_boot)
        if [ "$state" = active ] || [ "$state" = failed ]; then break; fi
        sleep 2
    done
    equal "it ran, and ended well" "$(systemctl show -p ActiveState --value api_maker_first_boot) $(systemctl show -p Result --value api_maker_first_boot)" "active success"
    has "  its output in the journal" "$(journalctl -u api_maker_first_boot --no-pager -o cat)" "Installed in"
    equal "  then disabled" "$(systemctl is-enabled api_maker_first_boot)" disabled
    equal "the state : installed, of the image" "$(sed -n 's/^state=//p; s/^image=//p' $CONFIG/installer.state | tr '\n' ' ')" "installed aws "
    at_least "SSH host keys of its own (cloud-init)" "$(ls /etc/ssh/ssh_host_*_key 2>/dev/null | wc -l)" 1
    equal "a machine ID of its own" "$(tr -d '\n' </etc/machine-id | wc -c)" 32
    # (run.sh wrote a line with logger after the image was made, in the SSH session of the image : it went nowhere)
    equal "the journal on disk : of this server only" "$(ls /var/log/journal | tr '\n' ' ')" "$(tr -d '\n' </etc/machine-id) "
    equal "  this start only : nothing of the server the image was made on" "$(journalctl --list-boots --no-pager -q | wc -l)" 1
    equal "  nothing said after the image was made" "$(journalctl --no-pager -q -o cat | grep -c 'e2e : said after the image was made' || true)" 0
    equal "the files of /var/log : nothing said after the image was made" "$(grep -rls 'e2e : said after the image was made' /var/log 2>/dev/null | wc -l)" 0
    if systemctl cat rsyslog.service >/dev/null 2>&1; then
        equal "  rsyslog : runs again" "$(systemctl is-active rsyslog.service)" active
    fi
    equal "where the panel reaches API Maker : the address its browser uses" "$(setting BE_HOST_PORT)" "http://__ip_address__:8080"
    equal "passDBEncryptDecrypt : 32 characters" "$(setting am__passDBEncryptDecrypt | tr -d '\n' | wc -c)" 32
    equal "passJWT : 32 characters" "$(setting am__passJWT | tr -d '\n' | wc -c)" 32
    at_least "passCommunication : 20 characters" "$(setting am__passCommunication | tr -d '\n' | wc -c)" 20
    equal "  .env : root only" "$(stat -c %a $ENV_FILE)" 600
    local users password
    users=$(cat $CONFIG/default-users.json)
    equal "the default users, from a file of this server" "$(setting am__importDefaultUsers)" "$CONFIG/default-users.json"
    equal "  root and admin" "$(jq -r '[.[].email] | join(" ")' <<<"$users")" "root@root.com admin@admin.com"
    password=$(jq -r '.[0].password' <<<"$users")
    equal "  one first password, random (no EC2 instance here)" "$(jq -r '[.[].password] | unique | length' <<<"$users") ${#password}" "1 20"
    equal "  changed at the first sign in" "$(jq -r '[.[].mustChangePassword] | unique | join(" ")' <<<"$users")" true
    equal "  root only" "$(stat -c %a $CONFIG/default-users.json)" 600
    has "how to sign in the first time" "$(cat $CONFIG/first-sign-in.txt)" "Their first password : $password"
    equal "  root only" "$(stat -c %a $CONFIG/first-sign-in.txt)" 600
    equal "api_maker_be : active, at boot" "$(systemctl is-active api_maker_be) $(systemctl is-enabled api_maker_be)" "active enabled"
    swap_and_kernel
    answers
}

again() {
    echo "A reboot after the first start"
    local _
    for _ in $(seq 1 60); do curl -fsS -o /dev/null --max-time 3 "http://127.0.0.1:$API_PORT/ping" && break; sleep 2; done
    equal "the first start does not run again" "$(systemctl show -p ActiveState --value api_maker_first_boot)" inactive
    equal "  the settings are the ones it made" "$(sha256sum $ENV_FILE | cut -c1-64)" "$(cat /root/env.sha256)"
    equal "api_maker_be runs again" "$(systemctl is-active api_maker_be)" active
    answers
}

for what in "$@"; do "$what"; done
echo "$PASSED passed, $FAILED failed"
exit "$FAILED"
