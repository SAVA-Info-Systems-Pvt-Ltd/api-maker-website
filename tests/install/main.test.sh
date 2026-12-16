#!/usr/bin/env bash
# The whole run of the installer (its main), every program of the server a fake : the jobs run at once, API Maker is
# set up and started once they all ended well, a second run is refused, a run that failed is done again with its
# secrets. The real installations are the tests of e2e/ (virtual machines).
source "$(dirname "$0")/lib.sh"

REAL_CURL=$(command -v curl)
export REAL_CURL
for program in modprobe timedatectl fallocate mkswap swapon swapoff chattr ldconfig apt-cache; do fake "$program"; done
fake systemd-detect-virt 'echo none; exit 1'
fake nproc 'echo 2'
fake ss 'exit 0'
fake ufw 'echo "Status: inactive"'
fake cloud-init 'echo "status: done"'
fake sysctl 'case "$1" in -n) echo "" ;; esac; exit 0'
fake df 'case "$1" in -Pk) echo "Filesystem 1024-blocks Used Available Capacity Mounted on"; echo "/dev/vda1 41943040 2097152 39845888 5% /" ;; *) echo "Filesystem 1048576-blocks Used Available Capacity Mounted on"; echo "/dev/vda1 40960 2048 38912 5% /" ;; esac'
fake dpkg 'echo arm64'
fake dpkg-query 'case "${@: -1}" in docker-ce) exit 1 ;; *) echo "install ok installed" ;; esac'
fake unzip 'while [ $# -gt 0 ]; do [ "$1" = -d ] && { mkdir -p "$2/instantclient_23_9"; touch "$2/instantclient_23_9/libclntsh.so.23.1"; }; shift; done'
fake caddy 'case "$1" in version) echo "v2.11.9 h1:x" ;; esac; exit 0'
# API Maker, once it runs, applies the settings of its built-in web server (it says so in edge.status.json).
cat >"$WORK/edge-applied" <<'EOF'
#!/usr/bin/env bash
edge=$ROOT/root/config/edge
[ -f "$edge/edge.json" ] || exit 0
jq '{running: true, appliedRevision: .revision, listeners: [{port: 80, state: "listening"}, {port: 8080, state: "listening"}], kernelTls: {on: true}}' "$edge/edge.json" >"$edge/edge.status.json"
EOF
chmod 755 "$WORK/edge-applied"
fake systemctl 'case "$*" in
    --version) echo "systemd 255 (255.4-1ubuntu8)" ;;
    "restart api_maker_be") [ -z "${FAKE_DOES_NOT_ANSWER:-}" ] && { touch "$WORK/up"; "$WORK/edge-applied"; } ;;
    "is-active --quiet api_maker_be") [ -f "$WORK/up" ]; exit $? ;;
    "show -p NRestarts --value api_maker_be") echo 5 ;;
    "show -p ActiveState --value "*) echo active ;;
    "show -p SubState --value "*) echo running ;;
    "show -p MainPID --value "*) echo 4321 ;;
    "is-enabled "*) echo enabled ;;
esac; exit 0'
# Docker comes with its packages ; its image is downloaded in a second, Redis answers.
cat >"$WORK/docker" <<'EOF'
#!/usr/bin/env bash
printf '%s\n' "docker $*" >>"$CALLS"
case "$1" in
    info | compose | rm) exit 0 ;;
    version) echo "Docker 29.10.1" ;;
    image) [ -f "$WORK/image" ] ;;
    pull) sleep 1; touch "$WORK/image" ;;
    exec) echo PONG ;;
esac
EOF
chmod 755 "$WORK/docker"
fake apt-get 'case "$*" in *" update"*) sleep 1 ;; *docker-ce*) sleep 2; cp "$WORK/docker" "$WORK/bin/docker" ;; esac; exit 0'
# The internet : Docker's key, Oracle's client (2 seconds), the license, API Maker once it started.
fake curl 'url=${@: -1}; out=""; for ((i = 1; i <= $#; i++)); do [ "${!i}" = -o ] && { j=$((i + 1)); out=${!j}; }; done
case "$url" in
    file://*) exec "$REAL_CURL" "$@" ;;
    http://127.0.0.1:*) [ -f "$WORK/up" ] ;;
    *download.oracle.com*) sleep 2; echo zip >"$out" ;;
    *get-license-core*) echo "{\"data\": \"THE LICENSE\"}" ;;
    *reset-mac-address*) echo "{}" ;;
    *) [ -n "$out" ] && [ "$out" != /dev/null ] && echo key >"$out"; exit 0 ;;
esac'
fake_archive "$WORK/api-maker-4.5.0-linux-arm64.tar.gz" 4.5.0 arm64
echo "not an archive" >"$WORK/broken.tar.gz"
fresh_root
setting() { sed -nE "s/^$1=\"?([^\"#]*[^\" #])\"?.*/\\1/p" "$ROOT/root/config/.env"; }
line_of() { grep -n -F "$2" <<<"$1" | head -n1 | cut -d: -f1; }

title "A fresh server"
out=$(AM_IP=203.0.113.7 AM_PACKAGE="$WORK/api-maker-4.5.0-linux-arm64.tar.gz" AM_LICENSE_KEY=KEY_1 installer main)
status=$?
equal "installed" "$status" 0
has "  said, with the time it took" "$out" "🍻  Installed in"
equal "  the state : installed, its version" "$(sed -n 's/^state=//p; s/^version=//p' "$ROOT/root/config/installer.state" | tr '\n' ' ')" "installed 4.5.0 "
equal "  current : the version" "$(readlink "$ROOT/root/projects/api_maker/current")" "$ROOT/root/projects/api_maker/releases/4.5.0"
equal "  its settings" "$(setting am__dataStore)" "sqlite:$ROOT/root/api_maker_data/api_maker.db"
equal "  its license" "$(cat "$ROOT/root/projects/api_maker/license.txt")" "THE LICENSE"
has "  the MAC address of the server registered" "$out" "The MAC address of this server is registered for the license."
check "  its service" test -f "$ROOT/etc/systemd/system/api_maker_be.service"
check "  its Redis" test -f "$ROOT/root/config/redis_api_maker.yml"
check "  the settings of its built-in web server (the default)" test -f "$ROOT/root/config/edge/edge.json"
refute "  no Caddyfile" test -e "$ROOT/root/config/Caddyfile"
check "  Docker's settings" test -f "$ROOT/etc/docker/daemon.json"
check "  the swap at every boot" grep -q "$ROOT/var/swap.img none swap sw 0 0" "$ROOT/etc/fstab"
check "  the settings of the kernel" test -f "$ROOT/etc/sysctl.d/90-api-maker.conf"
has "    the ports of the installation kept out of the ports of the connections out" "$(cat "$ROOT/etc/sysctl.d/90-api-maker.conf")" "net.ipv4.ip_local_reserved_ports = 38246,4626,7479,8080,8081"
check "  the Oracle Instant Client" test -f "$ROOT/opt/oracle/instantclient/libclntsh.so.23.1"
released=$(line_of "$out" "API Maker 4.5.0 : downloaded, checked")
oracle=$(line_of "$out" "Oracle Instant Client : ")
docker=$(line_of "$out" "Docker 29.10.1 : installed")
redis=$(line_of "$out" "Redis redis:7.4-alpine")
if [ -n "$released" ] && [ -n "$oracle" ] && [ -n "$docker" ] && [ -n "$redis" ] && [ "$released" -lt "$docker" ] && [ "$oracle" -lt "$docker" ] && [ "$docker" -lt "$redis" ]; then
    ok "at once : API Maker and Oracle's client downloaded while apt installed Docker ; Redis once Docker answered"
else
    ko "at once : API Maker and Oracle's client downloaded while apt installed Docker" "$out"
fi
written=$(line_of "$out" "Settings written")
if [ -n "$written" ] && [ "$written" -gt "$redis" ]; then ok "  the settings written once every job ended"; else ko "  the settings written once every job ended" "$out"; fi
calls_now=$(calls)
if [ "$(line_of "$calls_now" "systemctl restart api_maker_be")" -gt "$(line_of "$calls_now" "docker exec")" ]; then ok "  API Maker started once Redis answered"; else ko "  API Maker started once Redis answered" "$calls_now"; fi
has "  then its built-in web server applied its settings" "$out" "API Maker's built-in web server runs (in-"
hasnt "  no Caddy" "$calls_now" "restart caddy"
has "API Maker Launchpad said at the end" "$out" "Download it : https://apimaker.dev/download"
if [ "$(line_of "$out" "API Maker Launchpad :")" -lt "$(line_of "$out" "Installed in")" ]; then ok "  before the last line"; else ko "  before the last line" "$out"; fi
run=$(ls -1d "$ROOT"/root/logs/install/20*/ | tail -n1)
check "the logs of the run : a log per job" test -f "$run/packages.log" -a -f "$run/docker.log" -a -f "$run/release.log" -a -f "$run/redis.log" -a -f "$run/oracle.log" -a -f "$run/system.log"
check "  the hooks of apt skipped by its runs : their file" grep -q "#clear DPkg::Post-Invoke;" "$run/apt.conf"
hasnt "no secret printed" "$out" "$(setting am__passDBEncryptDecrypt)"

title "A second run"
cp "$ROOT/root/config/.env" "$WORK/env.before"
out=$(AM_IP=203.0.113.7 AM_PACKAGE="$WORK/api-maker-4.5.0-linux-arm64.tar.gz" installer main)
status=$?
equal "refused" "$status" 1
has "  says why" "$out" "API Maker 4.5.0 is installed on this server already"
check "  changes nothing" cmp -s "$WORK/env.before" "$ROOT/root/config/.env"

title "What the run leaves behind"
fresh_root
rm -f "$WORK/bin/docker" "$WORK/image" "$WORK/up"
AM_IP=203.0.113.7 AM_PACKAGE="$WORK/broken.tar.gz" installer main >"$WORK/main.out" 2>&1
check "the lock of the run : free as soon as the installer ends (nothing it started keeps it)" flock -n "$ROOT/root/logs/install/.lock" true
sleep 0.5
refute "  not a ticker of 20 seconds left (it would hold the output open : ssh and pipes would wait)" pgrep -f "^sleep 20$"

title "A run that fails before API Maker"
fresh_root
rm -f "$WORK/bin/docker" "$WORK/image" "$WORK/up"
out=$(AM_IP=203.0.113.7 AM_PACKAGE="$WORK/broken.tar.gz" installer main)
status=$?
equal "stops" "$status" 1
has "  says which job, and what to do" "$out" "The installation stopped : API Maker. Run the installer again once the cause is gone"
has "  the other jobs ended" "$out" "✅  Redis redis:7.4-alpine"
equal "  the state : installing" "$(sed -n 's/^state=//p' "$ROOT/root/config/installer.state")" installing
refute "  API Maker not set up" test -e "$ROOT/root/config/.env"
forget_calls
out=$(AM_IP=203.0.113.7 AM_PACKAGE="$WORK/api-maker-4.5.0-linux-arm64.tar.gz" installer main)
status=$?
equal "the same run again : installed" "$status" 0
has "  said" "$out" "An earlier run of the installer did not end : this one does the installation again"
has "  Docker installed already" "$out" "Docker 29.10.1 : installed already"
equal "  installed" "$(sed -n 's/^state=//p' "$ROOT/root/config/installer.state")" installed

title "A run where API Maker does not start"
fresh_root
rm -f "$WORK/bin/docker" "$WORK/image" "$WORK/up"
out=$(FAKE_DOES_NOT_ANSWER=1 AM_IP=203.0.113.7 AM_PACKAGE="$WORK/api-maker-4.5.0-linux-arm64.tar.gz" installer main)
status=$?
equal "stops" "$status" 1
has "  says so" "$out" "API Maker 4.5.0 did not start"
equal "  the state : installing" "$(sed -n 's/^state=//p' "$ROOT/root/config/installer.state")" installing
first=$(setting am__passDBEncryptDecrypt)
first_redis=$(sed -nE 's/.*pass: *"([A-Za-z0-9_]+)".*/\1/p' "$ROOT/root/config/.env" | head -n1)
out=$(AM_IP=203.0.113.7 AM_PACKAGE="$WORK/api-maker-4.5.0-linux-arm64.tar.gz" installer main)
status=$?
equal "the same run again : installed" "$status" 0
equal "  the secrets of the run that failed stay (API Maker may have written data with them)" "$(setting am__passDBEncryptDecrypt)" "$first"
equal "  the password of its Redis too" "$(sed -nE 's/.*pass: *"([A-Za-z0-9_]+)".*/\1/p' "$ROOT/root/config/.env" | head -n1)" "$first_redis"

title "Caddy in front"
fresh_root
rm -f "$WORK/bin/docker" "$WORK/image" "$WORK/up"
out=$(AM_IP=203.0.113.7 AM_PROXY=caddy AM_PACKAGE="$WORK/api-maker-4.5.0-linux-arm64.tar.gz" installer main)
status=$?
equal "installed" "$status" 0
check "  its Caddyfile" test -f "$ROOT/root/config/Caddyfile"
refute "  no settings of the built-in web server" test -e "$ROOT/root/config/edge/edge.json"
calls_now=$(calls)
has "  enabled at boot with API Maker" "$calls_now" "systemctl enable --quiet api_maker_be caddy"
has "  started with API Maker" "$calls_now" "systemctl restart caddy"
has "  said" "$out" "Caddy runs : ports 80, 8080 and 8081"
equal "  one reload of systemd" "$(grep -c '^systemctl daemon-reload$' "$CALLS")" 1

title "API Maker's data and its Redis on other servers"
fresh_root
rm -f "$WORK/bin/docker" "$WORK/image" "$WORK/up"
store='mongodb://api_maker:Mongo_Pass_123@10.0.0.20:27017/api_maker?authSource=admin&replicaSet=rs0'
nodes='{"nodes": [{"host": "10.0.0.30", "port": 6379, "pass": "Redis_Pass_123"}]}'
out=$(am__dataStore=$store am__redisInternal="$nodes" am__redisExternal="$nodes" am__logs__maxLogsCount=5000 AM_SHOW_SECRETS=yes AM_IP=203.0.113.7 AM_PACKAGE="$WORK/api-maker-4.5.0-linux-arm64.tar.gz" installer main)
status=$?
equal "installed" "$status" 0
equal "  its data : the store given" "$(sed -n "s/^am__dataStore='\(.*\)' # given to the installer\$/\\1/p" "$ROOT/root/config/.env")" "$store"
equal "  its Redis : the one given" "$(grep -cxF -e "am__redisInternal='$nodes' # given to the installer" -e "am__redisExternal='$nodes' # given to the installer" "$ROOT/root/config/.env")" 2
equal "  the other settings given" "$(tail -n1 "$ROOT/root/config/.env")" "am__logs__maxLogsCount='5000'"
calls_now=$(calls)
hasnt "  no Redis installed : not its image" "$calls_now" "docker pull"
refute "    nor its compose file" test -e "$ROOT/root/config/redis_api_maker.yml"
hasnt "    no job of it" "$out" "Redis redis:7.4-alpine"
has "    said" "$out" "10.0.0.30:6379 (am__redisInternal) ; 10.0.0.30:6379 (am__redisExternal) : none installed on this server"
has "    no port of the server kept for it" "$(cat "$ROOT/etc/sysctl.d/90-api-maker.conf")" "net.ipv4.ip_local_reserved_ports = 38246,4626,8080,8081"
has "  API Maker started" "$out" "🍻  Installed in"
has "  the summary : where its data is" "$out" "MongoDB (am__dataStore)"
has "    the secrets the servers of that data share" "$out" "the same secrets : give them AM_PASS_COMMUNICATION, AM_PASS_JWT and"
hasnt "    no password of a Redis of this server (AM_SHOW_SECRETS=yes)" "$out" "Redis password"
hasnt "  never the password of the store given" "$out" "Mongo_Pass_123"
hasnt "  nor the one of the Redis given" "$out" "Redis_Pass_123"

title "Settings refused : nothing done"
fresh_root
rm -f "$WORK/bin/docker" "$WORK/image" "$WORK/up"
out=$(AM_IP=203.0.113.7 AM_PROXY=nginx installer main)
status=$?
equal "stops" "$status" 1
has "  says why" "$out" "AM_PROXY is builtin, caddy or none, not 'nginx'"
runs=("$ROOT"/root/logs/install/20*/)
logs=("${runs[0]}"*.log)
equal "  not a job started : a run, its log alone" "${#runs[@]} $(basename "${logs[*]}")" "1 install.log"
refute "  no state" test -e "$ROOT/root/config/installer.state"

finish
