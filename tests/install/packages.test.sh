#!/usr/bin/env bash
# The packages and Docker, two jobs at once : the packages the installer needs (one update of the lists of Ubuntu, then
# the packages, downloaded before they are installed : the jobs waiting for jq or unzip go on), and Docker of docker.com
# (its packages from its repository alone, read into a folder of their own while the lists of Ubuntu are read ; from
# the lists of the server when it needs more of Ubuntu), with its settings written before it starts the first time,
# and what a server has already kept. apt, dpkg, Docker and systemd are fakes.
source "$(dirname "$0")/lib.sh"

fake systemd-detect-virt 'echo none; exit 1'
fake dpkg-query 'for p in $FAKE_INSTALLED; do [ "$p" = "${@: -1}" ] && { echo "install ok installed"; exit 0; }; done; exit 1'
fake dpkg 'echo arm64'
fake apt-cache 'for p in $FAKE_CANDIDATES; do [ "$p" = "$2" ] && { printf "%s:\n  Installed: (none)\n  Candidate: 1.0\n" "$2"; exit 0; }; done; printf "%s:\n  Installed: (none)\n  Candidate: (none)\n" "$2"'
fake systemctl
fake cloud-init 'case "$*" in "status") echo "status: ${FAKE_CLOUD_INIT:-done}" ;; esac'
fake curl 'for a; do case "$a" in */Release) [ -z "${FAKE_NO_DIST:-}" ] || exit 22 ;; esac; done; out=""; while [ $# -gt 0 ]; do [ "$1" = -o ] && out=$2; shift; done; [ -n "$out" ] && [ "$out" != /dev/null ] && echo key >"$out"; exit 0'
cat >"$WORK/docker" <<'EOF'
#!/usr/bin/env bash
printf '%s\n' "docker $*" >>"$CALLS"
case "$1" in
    info) exit 0 ;;
    compose) [ "${FAKE_COMPOSE:-yes}" = yes ] ;;
    version) echo "Docker 29.10.1" ;;
esac
EOF
chmod 755 "$WORK/docker"
# apt-get : what it was asked ; installing docker-ce brings the program docker, and says whether daemon.json was there.
# FAKE_ALONE_FAILS : Docker from its repository alone needs a package of Ubuntu the server does not have.
fake apt-get 'case "$*" in
    *" update"*) [ "${FAKE_APT_FAILS:-}" = update ] && exit 100 ;;
    *Dir::State::Lists=*docker-ce*) [ -n "${FAKE_ALONE_FAILS:-}" ] && { echo "E: Unable to correct problems, you have held broken packages."; exit 100; } ;;
esac
case "$*" in
    *"--download-only"*) ;;
    *docker-ce*) [ -f "$ROOT/etc/docker/daemon.json" ] && echo "daemon.json was there" >>"$CALLS"; cp "$WORK/docker" "$WORK/bin/docker" ;;
esac; exit 0'
BASE="curl ca-certificates jq tar gzip unzip openssl logrotate iproute2 procps util-linux pigz xz-utils"
DOCKER="docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin iptables"
# run_job NAME : the job, as the installer runs it, in a folder of a run ; what it said and what it made ready after.
run_job() {
    local run
    run=$(new_run_dir)
    # (T_… : the installer, once sourced, sets ORACLE, UBUNTU and CODENAME itself ; T_PARENT : the parent of the
    # installer, a process of the test in $ROOT/proc)
    installer "RUN_DIR=$run ORACLE=\${T_ORACLE:-yes} UBUNTU=\${T_UBUNTU:-24.04} CODENAME=\${T_CODENAME:-noble}
        if [ -n \"\${T_PARENT:-}\" ]; then mkdir -p \$PROC/\$\$; printf 'PPid:\t%s\n' \"\$T_PARENT\" >\$PROC/\$\$/status; fi
        (set -Eeuo pipefail; JOB_NAME=$1 IN_JOB=1; job_$1); echo \"exit \$?\"
        for f in base.ready docker.ready; do [ -f $run/\$f ] && echo \"\$f\"; done
        cat $run/$1.said 2>/dev/null"
}
apt_calls() { calls | grep -E '^apt-get' | sed -E 's/ -[oc] [^ ]+//g; s/^apt-get -q -y/apt-get/'; }
# process PID PARENT WORD… : a process of the test in $ROOT/proc : its parent, its command line (words ended by NUL).
process() {
    local pid=$1 parent=$2
    shift 2
    mkdir -p "$ROOT/proc/$pid"
    printf 'Name:\t%s\nPPid:\t%s\n' "${1##*/}" "$parent" >"$ROOT/proc/$pid/status"
    printf '%s\0' "$@" >"$ROOT/proc/$pid/cmdline"
}
runs_installer() { installer "cloud_init_runs_installer $1 && echo yes || echo no"; }

title "A fresh server : the packages of the installer"
fresh_root
out=$(FAKE_INSTALLED="curl ca-certificates tar gzip openssl logrotate iproute2 procps util-linux xz-utils" FAKE_CANDIDATES="libaio1t64 libaio1" run_job packages)
equal "apt : one update, the packages downloaded, then installed" "$(apt_calls)" "apt-get update
apt-get install --download-only --no-install-recommends jq unzip pigz libaio1t64
apt-get install --no-install-recommends jq unzip pigz libaio1t64"
update=$(calls | grep -m1 ' update')
has "  the update : without the lists of AppStream" "$update" "Acquire::IndexTargets::deb::DEP-11::DefaultEnabled=false"
has "    nor of command-not-found" "$update" "Acquire::IndexTargets::deb::CNF::DefaultEnabled=false"
has "    the lists there kept" "$update" "APT::Get::List-Cleanup=0"
has "the jobs waiting for packages go on" "$out" "exit 0
base.ready"
has "said" "$out" "Packages : jq unzip pigz libaio1t64"
hasnt "  nothing of Docker" "$(calls)" "docker"

title "A fresh server : Docker"
fresh_root
unfake docker
out=$(run_job docker)
equal "apt : the lists of its repository, its packages downloaded, then installed" "$(apt_calls)" "apt-get update
apt-get install --download-only --no-install-recommends $DOCKER
apt-get install --no-install-recommends $DOCKER"
update=$(calls | grep -m1 ' update')
has "  the lists of its repository alone" "$update" "Dir::Etc::SourceList=$ROOT/etc/apt/sources.list.d/docker.list -o Dir::Etc::SourceParts=/dev/null"
has "    in a folder of their own" "$update" "Dir::State::Lists=$ROOT/var/cache/apt/api-maker-docker/lists/"
hasnt "    not the lists of the server" "$update" "List-Cleanup"
has "  its packages in a folder of their own (the job packages downloads into the one of apt)" "$(calls | grep -m1 'download-only')" "Dir::Cache::Archives=$ROOT/var/cache/apt/api-maker-docker/archives/"
refute "  the folder gone once it is installed" test -e "$ROOT/var/cache/apt/api-maker-docker"
has "the settings of Docker there before it starts the first time" "$(calls)" "daemon.json was there"
equal "  logs rotated, containers kept while Docker restarts" "$(jq -c . "$ROOT/etc/docker/daemon.json")" '{"live-restore":true,"log-driver":"json-file","log-opts":{"max-file":"3","max-size":"10m"}}'
equal "the repository of Docker" "$(cat "$ROOT/etc/apt/sources.list.d/docker.list")" "deb [arch=arm64 signed-by=$ROOT/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu noble stable"
equal "  its key" "$(cat "$ROOT/etc/apt/keyrings/docker.asc")" key
has "Docker started at boot, and now" "$(calls)" "systemctl enable --now docker.service"
has "the jobs waiting for Docker go on" "$out" "exit 0
docker.ready"
hasnt "  not the ones waiting for the packages : the job packages says it" "$out" base.ready
has "said" "$out" "Docker 29.10.1 : installed"

title "Docker needs more of Ubuntu than the server has"
fresh_root
unfake docker
out=$(FAKE_ALONE_FAILS=1 run_job docker)
equal "its repository alone first, then the lists of the server read again" "$(apt_calls)" "apt-get update
apt-get install --download-only --no-install-recommends $DOCKER
apt-get update
apt-get install --no-install-recommends $DOCKER"
has "  the lists of the server : every repository" "$(calls | grep ' update' | tail -n1)" "APT::Get::List-Cleanup=0"
hasnt "    not Docker's alone" "$(calls | grep ' update' | tail -n1)" "SourceParts"
has "  its packages still in their folder" "$(calls | grep '^apt-get' | tail -n1)" "Dir::Cache::Archives=$ROOT/var/cache/apt/api-maker-docker/archives/"
has "  said in its log" "$out" "Docker needs packages of Ubuntu this server does not have"
has "  installed" "$out" "Docker 29.10.1 : installed"

title "A server that has everything"
fresh_root
cp "$WORK/docker" "$WORK/bin/docker"
out=$(FAKE_INSTALLED="$BASE libaio1t64" run_job packages)
equal "packages : no apt" "$(apt_calls)" ""
has "  said" "$out" "Packages : installed already"
has "  the jobs go on" "$out" "base.ready"
out=$(run_job docker)
equal "Docker : no apt" "$(apt_calls)" ""
has "  Docker started" "$(calls)" "docker info"
has "  said" "$out" "Docker 29.10.1 : installed already"
has "  the jobs go on" "$out" "docker.ready"

title "Docker there, without docker compose"
fresh_root
echo "deb [signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu noble stable" >"$ROOT/etc/apt/sources.list.d/docker.sources"
out=$(FAKE_COMPOSE=no FAKE_INSTALLED="docker-ce" run_job docker)
equal "of docker.com : its compose plugin, from its repository there already" "$(apt_calls)" "apt-get update
apt-get install --no-install-recommends docker-compose-plugin"
refute "  no second repository of Docker" test -f "$ROOT/etc/apt/sources.list.d/docker.list"
has "  said" "$out" "Docker 29.10.1 : docker compose added"
fresh_root
forget_calls
FAKE_COMPOSE=no FAKE_INSTALLED="docker.io" run_job docker >/dev/null
equal "of Ubuntu (docker.io) : its compose of Ubuntu, nothing replaced" "$(apt_calls)" "apt-get update
apt-get install --no-install-recommends docker-compose-v2"
refute "  daemon.json left as it is" test -f "$ROOT/etc/docker/daemon.json"

title "Packages of Ubuntu the ones of Docker replace"
fresh_root
unfake docker
FAKE_INSTALLED="containerd runc" run_job docker >/dev/null
has "removed first" "$(apt_calls)" "apt-get remove containerd runc
apt-get update"

title "libaio, for the Oracle Instant Client"
fresh_root
FAKE_INSTALLED="$BASE" FAKE_CANDIDATES="libaio1" T_UBUNTU=22.04 T_CODENAME=jammy run_job packages >/dev/null
has "Ubuntu 22.04 : libaio1" "$(apt_calls)" "apt-get install --no-install-recommends libaio1"
fresh_root
out=$(FAKE_INSTALLED="$BASE" FAKE_CANDIDATES="" run_job packages)
hasnt "none in Ubuntu : none asked for" "$(apt_calls)" libaio
has "  the installation goes on" "$out" "exit 0"
has "  said" "$out" "Packages : none to install"
fresh_root
T_ORACLE=no FAKE_INSTALLED="$BASE" FAKE_CANDIDATES="libaio1t64" run_job packages >/dev/null
equal "AM_ORACLE_CLIENT=no : not even asked for, no apt" "$(apt_calls)" ""

title "Docker on Ubuntu 22.04, and on an Ubuntu newer than its repository"
fresh_root
unfake docker
T_UBUNTU=22.04 T_CODENAME=jammy run_job docker >/dev/null
has "Ubuntu 22.04 : the repository of jammy" "$(cat "$ROOT/etc/apt/sources.list.d/docker.list")" " jammy stable"
fresh_root
unfake docker
FAKE_NO_DIST=1 T_CODENAME=questing run_job docker >/dev/null
has "a newer Ubuntu : the repository of the newest LTS" "$(cat "$ROOT/etc/apt/sources.list.d/docker.list")" " noble stable"

title "A daemon.json there before Docker"
fresh_root
unfake docker
echo '{"iptables": true, "log-opts": {"max-size": "50m"}}' >"$ROOT/etc/docker/daemon.json"
run_job docker >/dev/null
equal "what it says stays, what it lacks is added" "$(jq -c . "$ROOT/etc/docker/daemon.json")" '{"iptables":true,"live-restore":true,"log-driver":"json-file","log-opts":{"max-file":"3","max-size":"50m"}}'

title "AppArmor on, without its parser"
fresh_root
unfake docker
mkdir -p "$ROOT/sys/module/apparmor/parameters"
echo Y >"$ROOT/sys/module/apparmor/parameters/enabled"
PATH="$WORK/bin:/usr/bin:/bin" run_job docker >/dev/null
has "apparmor with the packages of Docker : Docker loads the profile of its containers with it" "$(apt_calls)" "apt-get install --no-install-recommends $DOCKER apparmor"

title "cloud-init still at work"
fresh_root
FAKE_CLOUD_INIT=running FAKE_INSTALLED="curl" run_job packages >/dev/null
has "apt waits for it : the packages" "$(calls)" "cloud-init status --wait"
fresh_root
unfake docker
FAKE_CLOUD_INIT=running run_job docker >/dev/null
has "  Docker" "$(calls)" "cloud-init status --wait"

title "cloud-init runs the installer (the user data of the server : curl … | bash)"
fresh_root
process 900 1 /usr/bin/python3 /usr/bin/cloud-init modules --mode=final
process 901 900 /bin/bash /var/lib/cloud/instance/scripts/part-001
process 902 901 bash
equal "a parent of the installer is cloud-init (its stage final : the scripts of the user)" "$(runs_installer 902)" yes
process 910 1 /usr/bin/python3 /usr/bin/cloud-init --all-stages
process 911 910 /bin/sh -c 'curl -fsSL https://apimaker.dev/v4/install.sh | bash'
process 912 911 bash
equal "  cloud-init in one process (cloud-init 24.3 and newer)" "$(runs_installer 912)" yes
process 920 1 'sshd: root@pts/0'
process 921 920 -bash
process 922 921 bash install.sh
equal "a shell over SSH : no" "$(runs_installer 922)" no
process 930 1 /usr/bin/bash /root/install.sh
equal "  run by systemd (systemd-run, the script of the one-click install page) : no" "$(runs_installer 930)" no
process 940 1 /bin/bash -c 'cloud-init status --wait && bash install.sh'
process 941 940 bash install.sh
equal "  cloud-init in the command of a parent, not its program : no" "$(runs_installer 941)" no
equal "  a process gone : no" "$(runs_installer 999)" no
fresh_root
process 900 1 /usr/bin/python3 /usr/bin/cloud-init modules --mode=final
out=$(T_PARENT=900 FAKE_CLOUD_INIT=running FAKE_INSTALLED="curl" run_job packages)
hasnt "no waiting for it : it waits for the installer (the packages)" "$(calls)" "status --wait"
has "  said" "$out" "cloud-init runs the installer (user data) : no waiting for it"
has "  apt goes on" "$(apt_calls)" "apt-get update"
has "  the job ends" "$out" "exit 0"
fresh_root
unfake docker
process 900 1 /usr/bin/python3 /usr/bin/cloud-init modules --mode=final
out=$(T_PARENT=900 FAKE_CLOUD_INIT=running run_job docker)
hasnt "  Docker" "$(calls)" "status --wait"
has "  Docker installed" "$out" "Docker 29.10.1 : installed"

title "apt fails"
fresh_root
out=$(FAKE_APT_FAILS=update FAKE_INSTALLED="curl" run_job packages)
has "the job fails" "$out" "exit 100"
hasnt "  the jobs waiting for packages do not go on" "$out" base.ready
run=$(new_run_dir)
: >"$run/packages.exit"
out=$(installer "RUN_DIR=$run; wait_ready base packages; echo \"waited \$?\"")
has "  they stop, and say why" "$out" "waited for 'base' : the job 'packages' ended without it"
has "  waited 1" "$out" "waited 1"

title "The installer's runs of apt"
run=$(new_run_dir)
forget_calls
installer "RUN_DIR=$run; write_apt_conf; apt_get install x" >/dev/null
has "without the hooks after them : their file" "$(calls)" "apt-get -c $run/apt.conf -q -y"
conf=$(cat "$run/apt.conf")
has "  the hooks after dpkg cleared" "$conf" "#clear DPkg::Post-Invoke;"
has "  the hooks after an update cleared" "$conf" "#clear APT::Update::Post-Invoke-Success;"
has "    but the stamp of the last update (apt-daily reads it)" "$conf" "update-success-stamp"
fake apt-get 'echo start >>"$CALLS"; sleep 0.5; echo end >>"$CALLS"'
forget_calls
installer "RUN_DIR=$run; apt_update & apt_update & wait" >/dev/null
equal "one update at a time : apt refuses a second one" "$(grep -E '^(start|end)$' "$CALLS" | tr '\n' ' ')" "start end start end "

finish
