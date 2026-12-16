#!/usr/bin/env bash
# The files the installer writes for API Maker and around it : its settings (.env), its services of systemd, the
# compose file of Redis, the Caddyfile, the settings of the built-in web server, what ufw lets in, the state of the
# installation ; and how API Maker is started. systemd, Caddy, ufw and the program of API Maker are fakes.
source "$(dirname "$0")/lib.sh"

fake systemctl
fake sleep
fake sysctl 'case "$1" in -n) name=FAKE_$(printf "%s" "$2" | tr ".-" "__"); printf "%s\n" "${!name:-}" ;; esac'
fresh_root
SETTINGS='SERVER_IP=203.0.113.7 PROXY=caddy SSL=no API_PORT=38246 PANEL_PORT=4626 REDIS_PORT=7479 REDIS_PASSWORD=RedisPass_123456789a
PASS_COMMUNICATION=c_123456789012345678901 PASS_JWT=j_234567890123456789012345678901 PASS_DB=d_234567890123456789012345678901 SERVER_NAME=primary'

title "Addresses"
urls='work_out_urls; echo "$PANEL_URL $API_URL $WS_URL"'
equal "Caddy, HTTP : the admin panel on 80, the APIs on 8080, the web sockets on 8081" "$(installer "$SETTINGS; $urls")" "http://203.0.113.7 http://203.0.113.7:8080 ws://203.0.113.7:8081"
equal "  HTTPS : the domains" "$(installer "$SETTINGS SSL=yes API_DOMAIN=api.shop.io WS_DOMAIN=ws.shop.io PANEL_DOMAIN=admin.shop.io; $urls")" "https://admin.shop.io https://api.shop.io wss://ws.shop.io"
equal "the built-in web server, HTTPS on the address" "$(installer "$SETTINGS PROXY=builtin SSL=ip; $urls")" "https://203.0.113.7 https://203.0.113.7 wss://203.0.113.7"
equal "  HTTP : as Caddy" "$(installer "$SETTINGS PROXY=builtin; $urls")" "http://203.0.113.7 http://203.0.113.7:8080 ws://203.0.113.7:8081"
equal "nothing in front : the ports of API Maker" "$(installer "$SETTINGS PROXY=none; $urls")" "http://203.0.113.7:4626 http://203.0.113.7:38246 ws://203.0.113.7:38246"

title "The settings of API Maker (.env)"
mkdir -p "$ROOT/root/config"
installer "$SETTINGS; work_out_urls; write_env" >/dev/null
env_file=$ROOT/root/config/.env
equal "root only" "$(stat -c %a "$env_file")" 600
settings=$(grep -v '^#' "$env_file" | grep -v '^$' | sed 's/ #.*//')
equal "every setting" "$settings" "BE_HOST_PORT=\"http://203.0.113.7:8080\"
am__serverName=primary
am__logFilePath=$ROOT/root/logs/api_maker_be.txt
am__port=38246
am__adminPanel__folder=\"$ROOT/root/projects/api_maker/current/admin-panel\"
am__adminPanel__port=4626
am__oracleClientPath=$ROOT/opt/oracle/instantclient
am__dataStore=\"sqlite:$ROOT/root/api_maker_data/api_maker.db\"
am__logs__dataStore=\"sqlite:$ROOT/root/api_maker_data/api_maker_logs.db\"
am__redisInternal='{\"nodes\": [{port:7479, host:\"127.0.0.1\", pass: \"RedisPass_123456789a\"}]}'
am__redisExternal='{\"nodes\": [{port:7479, host:\"127.0.0.1\", pass: \"RedisPass_123456789a\"}], redisValueExpireInSeconds: 7200, maxCharsResToCache: 1000000}'
am__passCommunication=\"c_123456789012345678901\"
am__passJWT=\"j_234567890123456789012345678901\"
am__passDBEncryptDecrypt=\"d_234567890123456789012345678901\""
out=$(installer "load_old_env; echo \"\$(old am__passDBEncryptDecrypt) \$(old am__port) \$(old BE_HOST_PORT)\"")
equal "  read back as written (comments after the values)" "$out" "d_234567890123456789012345678901 38246 http://203.0.113.7:8080"
refute "  no file left beside it" test -e "$env_file.new"

title "The settings of API Maker given, in its .env"
store='mongodb://api_maker:Mongo#Pass$1@10.0.0.20:27017/api_maker?authSource=admin&replicaSet=rs0'
nodes='{"nodes": [{"host": "10.0.0.30", "port": 6379, "pass": "Redis_Pass_123"}]}'
written() { installer "$SETTINGS; resolve_given; work_out_urls; write_env" >/dev/null; grep -v '^#' "$env_file" | grep -v '^$' | sed 's/ # .*//'; }
settings=$(am__dataStore=$store am__redisInternal="$nodes" am__redisExternal="$nodes" am__logs__maxLogsCount=5000 BE_HOST_PORT=https://api.shop.io written)
equal "each one in the place of the line of the installer, the others after them" "$settings" "BE_HOST_PORT='https://api.shop.io'
am__serverName=primary
am__logFilePath=$ROOT/root/logs/api_maker_be.txt
am__port=38246
am__adminPanel__folder=\"$ROOT/root/projects/api_maker/current/admin-panel\"
am__adminPanel__port=4626
am__oracleClientPath=$ROOT/opt/oracle/instantclient
am__dataStore='$store'
am__logs__dataStore=\"sqlite:$ROOT/root/api_maker_data/api_maker_logs.db\"
am__redisInternal='$nodes'
am__redisExternal='$nodes'
am__passCommunication=\"c_123456789012345678901\"
am__passJWT=\"j_234567890123456789012345678901\"
am__passDBEncryptDecrypt=\"d_234567890123456789012345678901\"
am__logs__maxLogsCount='5000'"
has "  said in it" "$(cat "$env_file")" "am__dataStore='$store' # given to the installer"
has "  the others under a line of their own" "$(cat "$env_file")" "# More settings of API Maker, as they were given to the installer.
am__logs__maxLogsCount='5000'"
equal "  root only" "$(stat -c %a "$env_file")" 600
equal "  read back as given" "$(installer 'load_old_env; old am__dataStore; echo; old am__redisInternal')" "$store
$nodes"
settings=$(am__mongo_db_connection=$store am__logs='{"enableLogs": true}' written)
has "the store of an installation made before dataStore, an object : in the place of the lines they take" "$settings" "am__oracleClientPath=$ROOT/opt/oracle/instantclient
am__mongo_db_connection='$store'
am__logs='{\"enableLogs\": true}'
am__redisInternal='{\"nodes\": [{port:7479, host:\"127.0.0.1\", pass: \"RedisPass_123456789a\"}]}'"
hasnt "  no store of the installer : API Maker would read it first" "$settings" "am__dataStore="
hasnt "  no line of the installer inside the object : API Maker would set it over the object" "$settings" "am__logs__dataStore="
settings=$(am__redisInternal__nodes='[{"host": "10.0.0.30", "port": 6379}]' am__BE_HOST_PORT=https://api.shop.io written)
has "a part of an object : the line of the installer stays" "$settings" "am__redisInternal='{\"nodes\": [{port:7479, host:\"127.0.0.1\", pass: \"RedisPass_123456789a\"}]}'"
equal "  the part after it all (API Maker sets an object, then its parts)" "$(tail -n1 <<<"$settings")" "am__redisInternal__nodes='[{\"host\": \"10.0.0.30\", \"port\": 6379}]'"
equal "  another name of BE_HOST_PORT : in its place" "$(head -n1 <<<"$settings")" "am__BE_HOST_PORT='https://api.shop.io'"
settings=$(am__u="it's \"quoted\"" am__v="it's \`ticked\`" am__w='C:\folder\' written)
equal "values with quotes, a \\ last : quoted so that API Maker reads them as they are" "$(tail -n3 <<<"$settings")" "am__u=\`it's \"quoted\"\`
am__v=\"it's \`ticked\`\"
am__w=C:\\folder\\"
equal "BE_HOST_PORT given : the address of the APIs and of their web sockets" "$(BE_HOST_PORT=https://api.shop.io installer "$SETTINGS; resolve_given; $urls")" "http://203.0.113.7 https://api.shop.io wss://api.shop.io"
installer "$SETTINGS; work_out_urls; write_env" >/dev/null

title "systemd"
installer "$SETTINGS SYSTEMD_VERSION=255 IN_CONTAINER=0; LANG=en_IN.UTF-8 TZ=Asia/Kolkata write_services" >/dev/null
unit=$(cat "$ROOT/etc/systemd/system/api_maker_be.service")
has "API Maker : current/api_maker_be, its folder, its .env" "$unit" "ExecStart=$ROOT/root/projects/api_maker/current/api_maker_be --appRoot=$ROOT/root/projects/api_maker --envPath=$ROOT/root/config/.env"
has "  restarted always, every second" "$unit" "Restart=always
RestartSec=1s"
has "  waiting longer after each crash in a row (systemd 254 and newer)" "$unit" "RestartSteps=10"
has "  never gives up" "$unit" "StartLimitIntervalSec=0"
has "  its log" "$unit" "StandardOutput=append:$ROOT/root/logs/api_maker_be.txt"
has "  a minute and a half to stop" "$unit" "TimeoutStopSec=90s"
has "  1048576 open files at least" "$unit" "LimitNOFILE=1048576"
has "  after Docker" "$unit" "After=network-online.target docker.service"
has "  as many threads and processes as the kernel allows" "$unit" "TasksMax=infinity"
service_env=$(cat "$ROOT/root/config/api_maker/api_maker_be.env")
has "the language and time zone of the installer go with it" "$service_env" 'LANG="en_IN.UTF-8"'
has "  the time zone" "$service_env" 'TZ="Asia/Kolkata"'
equal "  root only" "$(stat -c %a "$ROOT/root/config/api_maker/api_maker_be.env")" 600
has "its log rotated past 50 MB, 10 kept" "$(cat "$ROOT/root/config/api_maker/logrotate.conf")" "size 50M
    rotate 10"
has "  every 5 minutes" "$(cat "$ROOT/etc/systemd/system/api_maker_logrotate.timer")" "OnCalendar=*:0/5"
has "enabled at boot (Caddy in front : Caddy too), the timer started" "$(calls)" "systemctl enable --quiet api_maker_be caddy
systemctl enable --quiet --now api_maker_logrotate.timer"
equal "  one reload of systemd for every unit" "$(grep -c '^systemctl daemon-reload$' "$CALLS")" 1
forget_calls
installer "$SETTINGS PROXY=builtin SYSTEMD_VERSION=255 IN_CONTAINER=0; write_services" >/dev/null
has "  the built-in web server : API Maker alone" "$(calls)" "systemctl enable --quiet api_maker_be
systemctl enable --quiet --now api_maker_logrotate.timer"
installer "$SETTINGS SYSTEMD_VERSION=249 IN_CONTAINER=0; write_services" >/dev/null
hasnt "systemd 249 (Ubuntu 22.04) : no RestartSteps, it does not know them" "$(cat "$ROOT/etc/systemd/system/api_maker_be.service")" "RestartSteps"
FAKE_net_netfilter_nf_conntrack_max=4000000 FAKE_fs_nr_open=8000000 installer "$SETTINGS SYSTEMD_VERSION=255 IN_CONTAINER=0; write_services" >/dev/null
has "as many open files as the kernel tracks connections" "$(cat "$ROOT/etc/systemd/system/api_maker_be.service")" "LimitNOFILE=4000000"
equal "a word of systemd : %, \$ and spaces" "$(installer "systemd_word '/srv/my apps/50%\$x'")" '"/srv/my apps/50%%$$x"'

title "Redis"
mkdir -p "$ROOT/root/config"
installer "write_redis_compose redis:7.4-alpine 7479 RedisPass_123456789a 172.17.0.1" >/dev/null
compose=$(cat "$ROOT/root/config/redis_api_maker.yml")
has "on 127.0.0.1, and on docker0 for the sandboxes (- : never a reason not to start), its port, its password" "$compose" "command: redis-server --bind 127.0.0.1 -172.17.0.1 --port 7479 --loglevel warning --requirepass RedisPass_123456789a"
has "  says where" "$compose" "on 127.0.0.1:7479 of the server, and 172.17.0.1:7479 (docker0) for the sandboxes of API Maker"
installer "write_redis_compose redis:7.4-alpine 7479 RedisPass_123456789a ''" >/dev/null
has "  Docker without docker0 : 127.0.0.1 only" "$(cat "$ROOT/root/config/redis_api_maker.yml")" "command: redis-server --bind 127.0.0.1 --port 7479 --loglevel warning"
installer "write_redis_compose redis:7.4-alpine 7479 RedisPass_123456789a 172.17.0.1" >/dev/null
has "  the network of the server" "$compose" "network_mode: host"
has "  restarted always" "$compose" "restart: always"
has "  its data kept" "$compose" "- $ROOT/root/docker-data/redis_api_maker:/data"
hasnt "  no health check of Docker" "$compose" healthcheck
equal "  root only : its password is in it" "$(stat -c %a "$ROOT/root/config/redis_api_maker.yml")" 600
fake ip 'echo "3: docker0    inet 172.18.0.1/16 brd 172.18.255.255 scope global docker0"'
equal "the address of the server on Docker's network : docker0's" "$(installer docker_bridge_address)" 172.18.0.1
fake ip 'echo "Device \"docker0\" does not exist." >&2; exit 1'
equal "  none" "$(installer docker_bridge_address)" ""
unfake ip

title "Caddy"
fake caddy 'case "$1" in validate) [ -z "${FAKE_CADDY_INVALID:-}" ] || { echo "Error: adapting config"; exit 1; } ;; version) echo "v2.11.9 h1:x" ;; esac'
run=$(new_run_dir)
installer "$SETTINGS RUN_DIR=$run INSTALL_LOG=$run/install.log; write_caddyfile" >/dev/null
caddyfile=$(grep -v '^#' "$ROOT/root/config/Caddyfile")
has "without HTTPS : the APIs on 8080" "$caddyfile" ":8080 {
    reverse_proxy 127.0.0.1:38246
}"
has "  the web sockets on 8081" "$caddyfile" ":8081 {
    reverse_proxy 127.0.0.1:38246
}"
has "  the admin panel on 80" "$caddyfile" ":80 {
    reverse_proxy 127.0.0.1:4626
}"
has "  no admin API, errors only" "$caddyfile" "admin off"
has "  checked by Caddy" "$(calls)" "caddy validate --config $ROOT/root/config/Caddyfile.new --adapter caddyfile"
installer "$SETTINGS SSL=yes API_DOMAIN=api.shop.io WS_DOMAIN=api.shop.io PANEL_DOMAIN=admin.shop.io RUN_DIR=$run INSTALL_LOG=$run/install.log; write_caddyfile" >/dev/null
caddyfile=$(grep -v '^#' "$ROOT/root/config/Caddyfile")
has "HTTPS : the domain of the APIs" "$caddyfile" "api.shop.io {
    reverse_proxy 127.0.0.1:38246
}"
equal "  the web sockets on it : one site" "$(grep -c 'api.shop.io {' <<<"$caddyfile")" 1
has "  the domain of the admin panel" "$caddyfile" "admin.shop.io {
    reverse_proxy 127.0.0.1:4626
}"
cp "$ROOT/root/config/Caddyfile" "$WORK/caddyfile.before"
out=$(FAKE_CADDY_INVALID=1 installer "$SETTINGS RUN_DIR=$run INSTALL_LOG=$run/install.log; write_caddyfile")
has "a Caddyfile Caddy refuses : the installation stops" "$out" "The Caddyfile the installer wrote ($ROOT/root/config/Caddyfile.new) is not valid"
check "  the one there stays" cmp -s "$WORK/caddyfile.before" "$ROOT/root/config/Caddyfile"
installer "CADDY_OPEN_FILES=2097152; write_caddy_service" >/dev/null
unit=$(cat "$ROOT/etc/systemd/system/caddy.service")
has "its service : Caddy with this Caddyfile" "$unit" "ExecStart=$WORK/bin/caddy run --environ --config $ROOT/root/config/Caddyfile --adapter caddyfile"
has "  two open files for every client" "$unit" "LimitNOFILE=2097152"
has "  restarted always" "$unit" "Restart=always"
touch "$ROOT/lib/systemd/system/caddy.service"
rm -f "$ROOT/etc/systemd/system/caddy.service"
installer "CADDY_OPEN_FILES=2097152; write_caddy_service" >/dev/null
has "the service of a package of Caddy : only what changes" "$(cat "$ROOT/etc/systemd/system/caddy.service.d/api-maker.conf")" "ExecStart=
ExecStart=$WORK/bin/caddy run --environ --config $ROOT/root/config/Caddyfile --adapter caddyfile"
refute "  not a service of its own" test -e "$ROOT/etc/systemd/system/caddy.service"
unfake caddy

title "API Maker's built-in web server"
staged=$WORK/staged/4.5.0
fake_release "$staged" 4.5.0 arm64
chmod 755 "$staged/api_maker_be"
edge='write_edge >/dev/null && cat "$EDGE_FILE"'
json=$(installer "$SETTINGS PROXY=builtin IN_CONTAINER=1 STAGED=$staged; $edge")
equal "HTTP on the address" "$(jq -c '[.enabled, .managedBy, .apiMaker]' <<<"$json")" '[true,"installer",{"mode":"ip"}]'
check "  its revision" grep -qE '"revision": "in-[0-9a-f]{16}"' <<<"$json"
has "  its access log" "$json" "\"file\": \"$ROOT/root/logs/edge/access.log\""
json=$(installer "$SETTINGS PROXY=builtin SSL=ip IN_CONTAINER=1 STAGED=$staged; $edge")
equal "HTTPS on the address" "$(jq -c '.apiMaker' <<<"$json")" '{"mode":"ip","httpsOnIp":true,"publicAddresses":["203.0.113.7"]}'
json=$(installer "$SETTINGS PROXY=builtin SSL=yes API_DOMAIN=shop.io WS_DOMAIN=shop.io PANEL_DOMAIN=shop.io IN_CONTAINER=1 STAGED=$staged; $edge")
equal "one domain" "$(jq -c '.apiMaker' <<<"$json")" '{"mode":"oneDomain","adminDomain":"shop.io"}'
json=$(installer "$SETTINGS PROXY=builtin SSL=yes API_DOMAIN=api.shop.io WS_DOMAIN=api.shop.io PANEL_DOMAIN=admin.shop.io IN_CONTAINER=1 STAGED=$staged; $edge")
equal "domains" "$(jq -c '.apiMaker' <<<"$json")" '{"mode":"domains","adminDomain":"admin.shop.io","apiDomain":"api.shop.io","wsDomain":"api.shop.io"}'
equal "  root only" "$(stat -c %a "$ROOT/root/config/edge/edge.json")" 600
has "refused by the program about to start : the installation stops, with why" "$(FAKE_EDGE_REFUSE=1 installer "$SETTINGS PROXY=builtin IN_CONTAINER=1 STAGED=$staged; $edge")" "edge.json : refused"
rm -f "$ROOT/root/config/edge/edge.json"
installer "$SETTINGS PROXY=caddy STAGED=$staged; write_edge" >/dev/null
refute "Caddy in front : no settings of the built-in web server" test -e "$ROOT/root/config/edge/edge.json"
fake modprobe 'exit 0'
mkdir -p "$ROOT/sys/module/tls"
out=$(installer "$SETTINGS PROXY=builtin IN_CONTAINER=0 STAGED=$staged; write_edge")
has "kernel TLS : its module" "$out" "Kernel TLS : the module of the kernel is loaded"
equal "  at every boot" "$(cat "$ROOT/etc/modules-load.d/api-maker-tls.conf")" tls
status() { printf '%s' "$1" >"$ROOT/root/config/edge/edge.status.json"; }
fake curl 'exit 0'
status '{"running": true, "appliedRevision": "in-1", "listeners": [{"port": 80, "state": "listening"}], "kernelTls": {"on": true}}'
out=$(installer "$SETTINGS PROXY=builtin EDGE_REVISION=in-1; finish_edge")
has "API Maker applies them : said" "$out" "API Maker's built-in web server runs (in-1)"
has "  kernel TLS" "$out" "Kernel TLS : the kernel encrypts the connections"
has "  API Maker answers through it" "$out" "API Maker answers through it on port 8080"
status '{"running": true, "appliedRevision": "in-0", "failedRevision": "in-1", "problems": [{"file": "edge.json", "at": "tls", "message": "no"}], "listeners": []}'
has "API Maker refuses them : the installation stops, with why" "$(installer "$SETTINGS PROXY=builtin EDGE_REVISION=in-1; finish_edge")" "API Maker refused the settings of its built-in web server : edge.json tls : no"
status '{"running": true, "appliedRevision": "in-1", "listeners": [{"port": 80, "state": "waiting", "error": "address in use"}]}'
has "a port another program holds : the installation stops, with why" "$(installer "$SETTINGS PROXY=builtin EDGE_REVISION=in-1; finish_edge")" "The built-in web server waits for port(s) 80 (address in use) : another program holds them"
status '{"running": true, "appliedRevision": "in-1", "listeners": [], "certificates": [{"names": ["api.shop.io"], "state": "ordering"}]}'
has "a certificate still being ordered : a warning" "$(installer "$SETTINGS PROXY=builtin SSL=yes API_DOMAIN=api.shop.io WS_DOMAIN=api.shop.io PANEL_DOMAIN=api.shop.io EDGE_REVISION=in-1; finish_edge")" "The certificate of api.shop.io is not issued yet (ordering)"
unfake curl

title "ufw"
fake ufw 'case "$1" in status) if [ -n "${FAKE_UFW_ACTIVE:-}" ]; then echo "Status: active"; echo; echo "To Action From"; echo "-- ------ ----"; for r in ${FAKE_UFW_RULES:-}; do echo "$r ALLOW Anywhere"; done; else echo "Status: inactive"; fi ;; esac'
run=$(new_run_dir)
firewall() { forget_calls; installer "$SETTINGS FIREWALL=\${T_FIREWALL:-yes} RUN_DIR=$run INSTALL_LOG=$run/install.log $1; open_firewall" >/dev/null; calls | grep '^ufw allow' | sed 's/ comment.*//' | tr '\n' ',' ; }
equal "ufw off : nothing" "$(firewall '')" ""
equal "on, Caddy without HTTPS : 80, 443, 8080, 8081" "$(FAKE_UFW_ACTIVE=1 firewall '')" "ufw allow 80/tcp,ufw allow 443/tcp,ufw allow 8080/tcp,ufw allow 8081/tcp,"
equal "  with HTTPS : 80 and 443" "$(FAKE_UFW_ACTIVE=1 firewall 'SSL=yes')" "ufw allow 80/tcp,ufw allow 443/tcp,"
equal "  nothing in front : the ports of API Maker" "$(FAKE_UFW_ACTIVE=1 firewall 'PROXY=none')" "ufw allow 38246/tcp,ufw allow 4626/tcp,"
equal "  a port ufw has a rule for keeps it" "$(FAKE_UFW_ACTIVE=1 FAKE_UFW_RULES='80/tcp 22/tcp' firewall 'SSL=yes')" "ufw allow 443/tcp,"
equal "  AM_FIREWALL=no : nothing" "$(FAKE_UFW_ACTIVE=1 T_FIREWALL=no firewall '')" ""
unfake ufw

title "ufw : the sandboxes of API Maker reach Redis"
fake ufw 'case "$1" in
  status) if [ -n "${FAKE_UFW_ACTIVE:-}" ]; then echo "Status: active"; else echo "Status: inactive"; fi ;;
  show) echo "Added user rules :"; if [ -n "${FAKE_UFW_ADDED:-}" ]; then printf "%s\n" "$FAKE_UFW_ADDED"; else echo "(None)"; fi ;;
  allow) [ -z "${FAKE_UFW_FAIL:-}" ] || exit 1 ;;
esac'
fake ip 'echo "3: docker0    inet 172.17.0.1/16 brd 172.17.255.255 scope global docker0"'
sandboxes() { forget_calls; installer "$SETTINGS FIREWALL=\${T_FIREWALL:-yes} RUN_DIR=$run INSTALL_LOG=$run/install.log ${1:-}; sandboxes_reach_redis"; }
out=$(sandboxes)
equal "ufw off : the rule waits for it" "$(calls | grep '^ufw allow')" "ufw allow in on docker0 to any port 7479 proto tcp comment API Maker : Redis, for its sandboxes"
has "  said" "$out" "ufw : the sandboxes of API Maker (docker0) reach Redis on port 7479"
equal "  on : the same" "$(FAKE_UFW_ACTIVE=1 sandboxes >/dev/null; calls | grep -c '^ufw allow in on docker0 to any port 7479 proto tcp')" 1
equal "  another port of Redis" "$(sandboxes REDIS_PORT=6400 >/dev/null; calls | grep '^ufw allow' | sed 's/ comment.*//')" "ufw allow in on docker0 to any port 6400 proto tcp"
for theirs in "ufw allow in on docker0 to any port 7479 proto tcp" "ufw deny in on docker0 to any port 7479" "ufw allow in on docker0" "ufw allow in on docker0 comment 'amcr:docker0 Docker containers'"; do
    equal "  a rule of the person ($theirs) : as it is" "$(FAKE_UFW_ADDED=$theirs sandboxes >/dev/null; calls | grep -c '^ufw allow')" 0
done
equal "  other rules : added" "$(FAKE_UFW_ADDED=$'ufw allow 22/tcp\nufw allow in on docker0 to any port 74790 proto tcp' sandboxes >/dev/null; calls | grep -c '^ufw allow in on docker0 to any port 7479 proto tcp')" 1
has "  ufw refuses : a warning" "$(FAKE_UFW_FAIL=1 sandboxes)" "the sandboxes of API Maker could not be let in to Redis (ufw allow in on docker0 to any port 7479 proto tcp)"
out=$(FAKE_UFW_ACTIVE=1 T_FIREWALL=no sandboxes)
equal "AM_FIREWALL=no : nothing changes" "$(calls | grep -c '^ufw allow')" 0
has "  ufw on : what to run is said" "$out" "ufw : the sandboxes of API Maker reach Redis once ufw lets them : ufw allow in on docker0 to any port 7479 proto tcp"
equal "  ufw off : nothing said" "$(T_FIREWALL=no sandboxes)" ""
equal "the Redis of API Maker given (none on this server) : nothing" "$(FAKE_UFW_ACTIVE=1 sandboxes LOCAL_REDIS=no; calls | grep -c '^ufw')" 0
fake ip 'exit 1'
equal "Docker without docker0 : nothing" "$(sandboxes; calls | grep -c '^ufw')" 0
unfake ip
unfake ufw

title "The state of the installation"
out=$(installer 'set_state installing; state_of state; set_state installed 4.5.0; echo "$(state_of state) $(state_of version)"')
equal "installing, then installed with its version" "$out" "installing
installed 4.5.0"

title "Starting API Maker"
mkdir -p "$ROOT/root/projects/api_maker/releases/4.5.0" "$ROOT/root/logs"
fake systemctl 'case "$*" in "restart api_maker_be") echo "started" >>"$ROOT/root/logs/api_maker_be.txt"; [ -z "${FAKE_DOES_NOT_ANSWER:-}" ] && touch "$WORK/up" ;; "is-active --quiet api_maker_be") [ -f "$WORK/up" ]; exit $? ;; "show -p NRestarts --value api_maker_be") echo 5 ;; esac; exit 0'
fake curl '[ -f "$WORK/up" ]'
run=$(new_run_dir)
start="$SETTINGS RUN_DIR=$run INSTALL_LOG=$run/install.log RELEASE_VERSION=4.5.0 STAGED=$ROOT/root/projects/api_maker/releases/4.5.0; start_api_maker"
echo "a line of before" >"$ROOT/root/logs/api_maker_be.txt"
out=$(installer "$start")
has "it answers : said" "$out" "API Maker 4.5.0 answers on port 38246, its admin panel on port 4626"
equal "current : the version" "$(readlink "$ROOT/root/projects/api_maker/current")" "$ROOT/root/projects/api_maker/releases/4.5.0"
rm -f "$WORK/up"
forget_calls
out=$(FAKE_DOES_NOT_ANSWER=1 installer "$start")
has "it does not answer : the installation stops" "$out" "API Maker 4.5.0 did not start"
has "  with the end of its log, of this start only" "$out" "    started"
hasnt "  not the lines of before" "$out" "a line of before"
has "  what to run" "$out" "systemctl status api_maker_be ; tail -n 100"
equal "  it gave up after 10 seconds (40 tries) : systemd says it stops again and again" "$(grep -c '^sleep 0.25$' "$CALLS")" 40
unfake curl
fake systemctl

title "The versions kept"
releases=$ROOT/root/projects/api_maker/releases
rm -rf "$releases"
for version in 4.2.0 4.3.0 4.4.0 4.4.2 4.5.0; do mkdir -p "$releases/$version"; done
touch -d "2026-12-01" "$releases/4.2.0" "$releases/4.3.0"; touch -d "2026-12-02" "$releases/4.4.0"; touch -d "2026-12-03" "$releases/4.4.2"; touch -d "2026-12-04" "$releases/4.5.0"
ln -sfn "$releases/4.3.0" "$ROOT/root/projects/api_maker/current"
installer 'prune_releases' >/dev/null
equal "the newest three, and the one that runs" "$(ls "$releases" | tr '\n' ' ')" "4.3.0 4.4.0 4.4.2 4.5.0 "

title "API Maker Launchpad, at the end"
equal "columns : one a character, two an emoji" "$(installer 'columns "ab✓é🚀"')" 6
out=$(installer 'print_launchpad')
has "said in a box : where to download it" "$out" "Download it : https://apimaker.dev/download"
has "  what it does" "$out" "it installs API Maker on servers you rent anywhere"
widths=$(sed '/^$/d' <<<"$out" | while IFS= read -r line; do printf '%s' "$line" | LC_ALL=C.UTF-8 wc -L; done | sort -u | tr '\n' ' ')
equal "  every line as wide : 78 columns (a terminal of 80)" "$widths" "78 "

finish
