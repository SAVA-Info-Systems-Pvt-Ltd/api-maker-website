#!/usr/bin/env bash
# The settings of the installer : its variables (AM_…), what each one defaults to, what is refused before anything is
# installed, and which servers it takes (a fresh one, or one where a run of it did not end).
source "$(dirname "$0")/lib.sh"

fake ss 'exit 0'
fake systemd-detect-virt 'echo none; exit 1'
fake getent 'case "$2" in api.shop.io | admin.shop.io | ws.shop.io | shop.io) echo "203.0.113.7 STREAM $2" ;; elsewhere.io) echo "198.51.100.1 STREAM $2" ;; esac'
resolved='resolve_settings && echo "$PROXY|$SSL|$API_PORT|$PANEL_PORT|$REDIS_PORT|$ORACLE|$FIREWALL|$SERVER_NAME|$VERSION_WANTED"'
fresh_root

title "Arguments : none, the settings are variables"
out=$(bash "$INSTALLER" --version=latest 2>&1); status=$?
equal "an argument : refused" "$status" 1
has "  with what to do" "$out" "The installer takes no arguments : its settings are variables of the environment (AM_…)"
out=$(bash "$INSTALLER" --help 2>&1)
has "--help : the variables" "$out" "AM_PROXY=builtin|caddy|none"
has "  every one" "$out" "AM_SWAP_MB=<MB>|0"
hasnt "  without the marks of comments" "$out" "#  AM_"
has "  API Maker Launchpad, for more servers" "$out" "https://apimaker.dev/download"
out=$(installer 'echo sourced')
equal "sourced, the installer only defines its functions" "$out" sourced

title "Defaults"
out=$(AM_IP=203.0.113.7 installer "$resolved")
equal "the built-in web server, no HTTPS, the ports, Oracle, ufw, primary, latest" "$out" "builtin|no|38246|4626|7479|yes|yes|primary|latest"
out=$(AM_IP=203.0.113.7 installer 'resolve_settings && echo "${#PASS_COMMUNICATION} ${#PASS_JWT} ${#PASS_DB} ${#REDIS_PASSWORD}"')
equal "new secrets : passCommunication 20, passJWT 32, passDBEncryptDecrypt 32, Redis 20" "$out" "20 32 32 20"
out=$(AM_IP=203.0.113.7 installer 'resolve_settings && printf "%s" "$PASS_COMMUNICATION$PASS_JWT$PASS_DB$REDIS_PASSWORD"')
check "  of a-z, A-Z, 0-9 and _ only" grep -qE '^[A-Za-z0-9_]{104}$' <<<"$out"
out=$(AM_IP=203.0.113.7 installer 'resolve_settings && echo "$PASS_DB"; resolve_settings && echo "$PASS_DB"')
refute "  a new one each time" test "$(sed -n 1p <<<"$out")" = "$(sed -n 2p <<<"$out")"
equal "npm : its registry and scope" "$(AM_IP=203.0.113.7 installer 'resolve_settings && echo "$NPM_REGISTRY $NPM_SCOPE"')" "https://registry.npmjs.org @sava-info-systems"
equal "  another registry" "$(AM_IP=203.0.113.7 AM_NPM_REGISTRY=http://127.0.0.1:4873/ installer 'resolve_settings && echo "$NPM_REGISTRY"')" "http://127.0.0.1:4873"

title "The version"
equal "v4.5.0 : 4.5.0" "$(AM_IP=203.0.113.7 AM_VERSION=v4.5.0 installer 'resolve_settings && echo $VERSION_WANTED')" 4.5.0
equal "a beta" "$(AM_IP=203.0.113.7 AM_VERSION=4.6.0-beta.1 installer 'resolve_settings && echo $VERSION_WANTED')" 4.6.0-beta.1
has "something else : refused" "$(AM_IP=203.0.113.7 AM_VERSION=newest installer "$resolved")" "AM_VERSION is latest or a version like 4.5.0, not 'newest'"
has "AM_PACKAGE : a file that is not there" "$(AM_IP=203.0.113.7 AM_PACKAGE=/nowhere.tar.gz installer "$resolved")" "AM_PACKAGE : no file /nowhere.tar.gz"
touch "$WORK/release.tar.gz"
equal "AM_PACKAGE : its full path" "$(cd "$WORK" && AM_IP=203.0.113.7 AM_PACKAGE=release.tar.gz installer 'resolve_settings && echo $PACKAGE')" "$WORK/release.tar.gz"
equal "  a URL as it is" "$(AM_IP=203.0.113.7 AM_PACKAGE=https://example.com/a.tgz installer 'resolve_settings && echo $PACKAGE')" "https://example.com/a.tgz"
equal "the license key, without spaces" "$(AM_IP=203.0.113.7 AM_LICENSE_KEY=' KEY_1 ' installer 'resolve_settings && echo "[$LICENSE_KEY]"')" "[KEY_1]"

title "The address of the server"
equal "AM_IP" "$(AM_IP=198.51.100.20 installer 'resolve_settings && echo $SERVER_IP')" 198.51.100.20
has "  not an address : refused" "$(AM_IP=300.1.1.1 installer "$resolved")" "AM_IP : '300.1.1.1' is not a valid IPv4 address"
fake curl 'case "$*" in *ipinfo.io*) echo 198.51.100.30 ;; *) exit 7 ;; esac'
equal "found : what the internet sees" "$(installer 'resolve_settings && echo $SERVER_IP')" 198.51.100.30
fake curl 'case "$*" in *ipify*) echo 198.51.100.31 ;; *) exit 7 ;; esac'
equal "  another service when the first one does not answer" "$(installer 'resolve_settings && echo $SERVER_IP')" 198.51.100.31
fake curl 'exit 7'
fake hostname 'echo "10.0.0.5 172.17.0.1"'
equal "  the first address of the server without the internet" "$(installer 'resolve_settings && echo $SERVER_IP')" 10.0.0.5
fake hostname 'exit 1'
has "  nothing found : refused, with what to do" "$(installer "$resolved")" "give it as AM_IP=<address>"
unfake curl; unfake hostname

title "In front of API Maker, HTTPS"
equal "builtin" "$(AM_IP=203.0.113.7 AM_PROXY=builtin installer "$resolved")" "builtin|no|38246|4626|7479|yes|yes|primary|latest"
equal "caddy" "$(AM_IP=203.0.113.7 AM_PROXY=caddy installer "$resolved")" "caddy|no|38246|4626|7479|yes|yes|primary|latest"
equal "none" "$(AM_IP=203.0.113.7 AM_PROXY=none installer "$resolved")" "none|no|38246|4626|7479|yes|yes|primary|latest"
has "nginx : refused" "$(AM_IP=203.0.113.7 AM_PROXY=nginx installer "$resolved")" "AM_PROXY is builtin, caddy or none, not 'nginx'"
has "AM_SSL=maybe : refused" "$(AM_IP=203.0.113.7 AM_SSL=maybe installer "$resolved")" "AM_SSL is yes, no or ip, not 'maybe'"
equal "AM_SSL=ip with builtin" "$(AM_IP=203.0.113.7 AM_PROXY=builtin AM_SSL=ip installer 'resolve_settings && echo $SSL')" ip
equal "  by default" "$(AM_IP=203.0.113.7 AM_SSL=ip installer 'resolve_settings && echo "$PROXY $SSL"')" "builtin ip"
has "  with Caddy : refused" "$(AM_IP=203.0.113.7 AM_PROXY=caddy AM_SSL=ip installer "$resolved")" "AM_SSL=ip (HTTPS on the address of the server) needs AM_PROXY=builtin"
has "HTTPS without a web server in front : refused" "$(AM_IP=203.0.113.7 AM_PROXY=none AM_SSL=yes installer "$resolved")" "HTTPS needs a web server in front of API Maker"
has "AM_SSL=yes without a domain : refused" "$(AM_IP=203.0.113.7 AM_SSL=yes installer "$resolved")" "needs the domain of the APIs : AM_API_DOMAIN=api.example.com"
has "domains with AM_SSL=no : refused" "$(AM_IP=203.0.113.7 AM_SSL=no AM_API_DOMAIN=api.shop.io installer "$resolved")" "Domains are for HTTPS with Let's Encrypt"

title "Domains"
domains='resolve_settings && echo "$SSL $API_DOMAIN $WS_DOMAIN $PANEL_DOMAIN"'
equal "Caddy : the APIs and the admin panel ; the web sockets take the domain of the APIs" \
    "$(AM_IP=203.0.113.7 AM_PROXY=caddy AM_API_DOMAIN=api.shop.io AM_PANEL_DOMAIN=admin.shop.io installer "$domains")" "yes api.shop.io api.shop.io admin.shop.io"
equal "  a domain of their own" "$(AM_IP=203.0.113.7 AM_PROXY=caddy AM_API_DOMAIN=api.shop.io AM_WS_DOMAIN=ws.shop.io AM_PANEL_DOMAIN=admin.shop.io installer "$domains")" "yes api.shop.io ws.shop.io admin.shop.io"
has "Caddy without a domain for the admin panel : refused" "$(AM_IP=203.0.113.7 AM_PROXY=caddy AM_API_DOMAIN=api.shop.io installer "$domains")" "Caddy needs a domain of its own for the admin panel"
has "Caddy, the admin panel on the domain of the APIs : refused" "$(AM_IP=203.0.113.7 AM_PROXY=caddy AM_API_DOMAIN=api.shop.io AM_PANEL_DOMAIN=api.shop.io installer "$domains")" "With Caddy the admin panel needs a domain of its own"
equal "the built-in web server : one domain for everything" "$(AM_IP=203.0.113.7 AM_PROXY=builtin AM_API_DOMAIN=shop.io installer "$domains")" "yes shop.io shop.io shop.io"
equal "  by default : a domain alone is enough" "$(AM_IP=203.0.113.7 AM_API_DOMAIN=shop.io installer 'resolve_settings && echo "$PROXY $SSL $API_DOMAIN $WS_DOMAIN $PANEL_DOMAIN"')" "builtin yes shop.io shop.io shop.io"
equal "  the APIs and the admin panel each on a domain" "$(AM_IP=203.0.113.7 AM_API_DOMAIN=api.shop.io AM_PANEL_DOMAIN=admin.shop.io installer "$domains")" "yes api.shop.io api.shop.io admin.shop.io"
has "  the admin panel with the APIs, the web sockets elsewhere : refused" "$(AM_IP=203.0.113.7 AM_PROXY=builtin AM_API_DOMAIN=shop.io AM_WS_DOMAIN=ws.shop.io installer "$domains")" "give the web sockets that domain too"
has "  the admin panel with the web sockets only : refused" "$(AM_IP=203.0.113.7 AM_PROXY=builtin AM_API_DOMAIN=api.shop.io AM_WS_DOMAIN=ws.shop.io AM_PANEL_DOMAIN=ws.shop.io installer "$domains")" "give the APIs that domain too"
has "an address : refused" "$(AM_IP=203.0.113.7 AM_API_DOMAIN=203.0.113.7 AM_PANEL_DOMAIN=admin.shop.io installer "$domains")" "a domain name, not an IP address"
has "a URL : refused" "$(AM_IP=203.0.113.7 AM_API_DOMAIN=https://api.shop.io AM_PANEL_DOMAIN=admin.shop.io installer "$domains")" "the domain alone, without http(s)://"
has "a domain that points elsewhere : refused" "$(AM_IP=203.0.113.7 AM_API_DOMAIN=elsewhere.io AM_PANEL_DOMAIN=admin.shop.io installer "$domains")" "it does not point to 203.0.113.7"
equal "  taken with AM_SKIP_DNS_CHECK=yes" "$(AM_IP=203.0.113.7 AM_API_DOMAIN=elsewhere.io AM_PANEL_DOMAIN=admin.shop.io AM_SKIP_DNS_CHECK=yes installer "$domains")" "yes elsewhere.io elsewhere.io admin.shop.io"

title "Ports"
equal "their own ports" "$(AM_IP=203.0.113.7 AM_API_PORT=5000 AM_PANEL_PORT=5001 AM_REDIS_PORT=6400 installer "$resolved")" "builtin|no|5000|5001|6400|yes|yes|primary|latest"
has "port 80 : refused" "$(AM_IP=203.0.113.7 AM_API_PORT=80 installer "$resolved")" "AM_API_PORT : a port between 2000 and 60000, not '80'"
has "one port twice : refused" "$(AM_IP=203.0.113.7 AM_PANEL_PORT=38246 installer "$resolved")" "need a port each"
has "the port of the web server in front : refused" "$(AM_IP=203.0.113.7 AM_API_PORT=8080 installer "$resolved")" "Port 8080 is the one the web server in front of API Maker answers on"
equal "  taken without a web server in front" "$(AM_IP=203.0.113.7 AM_PROXY=none AM_API_PORT=8080 installer 'resolve_settings && echo $API_PORT')" 8080
fake ss 'case "$*" in *":38246 )"*) echo "LISTEN 0 4096 *:38246 *:* users:((\"nginx\",pid=7,fd=6))" ;; esac'
has "a port taken : refused, with its program" "$(AM_IP=203.0.113.7 installer "$resolved")" "Port 38246, for API Maker (AM_API_PORT), is taken by nginx"
fake ss 'case "$*" in *":80 )"*) echo "LISTEN 0 4096 *:80 *:* users:((\"apache2\",pid=7,fd=6))" ;; esac'
has "port 80 taken : the way out is said" "$(AM_IP=203.0.113.7 installer "$resolved")" "AM_PROXY=none leaves ports 80 and 443 to it"
equal "  AM_PROXY=none does not need it" "$(AM_IP=203.0.113.7 AM_PROXY=none installer 'resolve_settings && echo $PROXY')" none
fake ss 'case "$*" in *":8080 )"*) echo "LISTEN 0 4096 *:8080 *:* users:((\"java\",pid=7,fd=6))" ;; esac'
has "without HTTPS, port 8080 too" "$(AM_IP=203.0.113.7 installer "$resolved")" "Port 8080, for the APIs behind it, is taken by java"
equal "  not with HTTPS" "$(AM_IP=203.0.113.7 AM_API_DOMAIN=api.shop.io AM_PANEL_DOMAIN=admin.shop.io installer 'resolve_settings && echo $SSL')" yes
fake ss 'exit 0'

title "Secrets and names"
equal "the secrets given" "$(AM_IP=203.0.113.7 AM_PASS_COMMUNICATION=c_123456789012345678901 AM_PASS_JWT=j_123456789012345678901 AM_PASS_DB_ENCRYPT_DECRYPT=d_234567890123456789012345678901 installer 'resolve_settings && echo "$PASS_COMMUNICATION $PASS_JWT $PASS_DB"')" \
    "c_123456789012345678901 j_123456789012345678901 d_234567890123456789012345678901"
has "passDBEncryptDecrypt of 31 characters : refused" "$(AM_IP=203.0.113.7 AM_PASS_DB_ENCRYPT_DECRYPT=d_23456789012345678901234567890 installer "$resolved")" "AM_PASS_DB_ENCRYPT_DECRYPT : exactly 32 characters"
has "a '-' in a secret : refused" "$(AM_IP=203.0.113.7 AM_PASS_JWT=j-123456789012345678901 installer "$resolved")" "AM_PASS_JWT : only a-z, A-Z, 0-9 and _"
has "passCommunication of 19 characters : refused" "$(AM_IP=203.0.113.7 AM_PASS_COMMUNICATION=c_12345678901234567 installer "$resolved")" "AM_PASS_COMMUNICATION : at least 20 characters"
equal "AM_SERVER_NAME" "$(AM_IP=203.0.113.7 AM_SERVER_NAME=shop-1 installer 'resolve_settings && echo $SERVER_NAME')" shop-1
has "  with a space : refused" "$(AM_IP=203.0.113.7 AM_SERVER_NAME='shop 1' installer "$resolved")" "AM_SERVER_NAME : 2 to 64 letters"

title "The settings of API Maker given (am__…)"
given='resolve_settings && echo "${GIVEN_NAMES[*]}|$STORE_GIVEN|$LOGS_GIVEN|$LOCAL_REDIS"'
store='mongodb://api_maker:Mongo_Pass_123@10.0.0.20:27017/api_maker?authSource=admin&replicaSet=rs0'
nodes='{"nodes": [{"host": "10.0.0.30", "port": 6379, "pass": "Redis_Pass_123"}]}'
equal "none : the installer's settings, its Redis" "$(AM_IP=203.0.113.7 installer "$given")" "|||yes"
equal "every am__…, BE_HOST_PORT and uniqueServerId, in order ; what they name" \
    "$(AM_IP=203.0.113.7 am__dataStore=$store am__logs__maxLogsCount=5000 BE_HOST_PORT=https://api.shop.io uniqueServerId=api-1 OTHER=x installer "$given")" \
    "BE_HOST_PORT am__dataStore am__logs__maxLogsCount uniqueServerId|am__dataStore||yes"
equal "  a setting of a later API Maker too" "$(AM_IP=203.0.113.7 am__aSettingOfLater__itsPart=7 installer "$given")" "am__aSettingOfLater__itsPart|||yes"
equal "  their values as they are" "$(AM_IP=203.0.113.7 am__redisInternal="$nodes" installer 'resolve_settings && printf "%s" "${GIVEN[am__redisInternal]}"')" "$nodes"
equal "  an empty one : none (API Maker reads it so)" "$(AM_IP=203.0.113.7 am__dataStore='' installer "$given")" "|||yes"
equal "the store of an installation made before dataStore" "$(AM_IP=203.0.113.7 am__mongo_db_connection=$store installer "$given")" "am__mongo_db_connection|am__mongo_db_connection||yes"
equal "the store of the logs, or their object" \
    "$(AM_IP=203.0.113.7 am__logs__mongo_db_connection_logs=$store installer "$given" | cut -d'|' -f3)|$(AM_IP=203.0.113.7 am__logs='{"enableLogs": true}' installer "$given" | cut -d'|' -f3)" \
    "am__logs__mongo_db_connection_logs|am__logs"
equal "the Redis of API Maker, internal and external : none installed" "$(AM_IP=203.0.113.7 am__redisInternal="$nodes" am__redisExternal="$nodes" installer "$given" | cut -d'|' -f4)" no
equal "  their nodes" "$(AM_IP=203.0.113.7 am__redisInternal__nodes='[{"host": "10.0.0.30", "port": 6379}]' am__redisExternal="$nodes" installer "$given" | cut -d'|' -f4)" no
equal "  the internal one only : the installer's for the external one" "$(AM_IP=203.0.113.7 am__redisInternal="$nodes" installer "$given" | cut -d'|' -f4)" yes
equal "  another part of them : the installer's" "$(AM_IP=203.0.113.7 am__redisInternal__maxCharsToStoreInConsoleLogs=1000 am__redisExternal="$nodes" installer "$given" | cut -d'|' -f4)" yes
equal "  none installed : its port is no port of this server" "$(AM_IP=203.0.113.7 AM_API_PORT=7479 am__redisInternal="$nodes" am__redisExternal="$nodes" installer 'resolve_settings && echo $API_PORT')" 7479
has "    with it : one port twice is refused" "$(AM_IP=203.0.113.7 AM_API_PORT=7479 installer "$resolved")" "and Redis (AM_REDIS_PORT 7479) need a port each."
has "    API Maker and its admin panel on one port : refused all the same" "$(AM_IP=203.0.113.7 AM_PANEL_PORT=38246 am__redisInternal="$nodes" am__redisExternal="$nodes" installer "$resolved")" "API Maker (AM_API_PORT 38246) and its admin panel (AM_PANEL_PORT 38246) need a port each."
fake ss 'case "$*" in *":7479 )"*) echo "LISTEN 0 511 127.0.0.1:7479 0.0.0.0:* users:((\"redis-server\",pid=7,fd=6))" ;; esac'
equal "    another program on its port : no matter" "$(AM_IP=203.0.113.7 am__redisInternal="$nodes" am__redisExternal="$nodes" installer 'resolve_settings && echo taken')" taken
fake ss 'exit 0'
has "a setting the installer writes : refused, with what gives it" "$(AM_IP=203.0.113.7 am__port=5000 installer "$resolved")" "am__port : the installer writes it itself (the port of the APIs : AM_API_PORT gives it)."
has "  an object that holds one" "$(AM_IP=203.0.113.7 am__adminPanel='{"port": 5001}' installer "$resolved")" "am__adminPanel : the installer writes am__adminPanel__port itself (the port of the admin panel : AM_PANEL_PORT gives it)."
has "  a part of one" "$(AM_IP=203.0.113.7 am__passJWT__x=1 installer "$resolved")" "am__passJWT__x : the installer writes am__passJWT itself (a secret : AM_PASS_JWT gives it)."
has "  its log" "$(AM_IP=203.0.113.7 logFilePath=/tmp/x.log installer "$resolved")" "logFilePath : the installer writes it itself (the log systemd writes and the dashboard shows, $ROOT/root/logs/api_maker_be.txt)."
has "  the settings of the built-in web server" "$(AM_IP=203.0.113.7 am__edge__folder=/srv/edge installer "$resolved")" "am__edge__folder : the installer writes it itself"
equal "  a setting beside them : taken" "$(AM_IP=203.0.113.7 am__portal=x am__adminPanelTheme=dark installer "$given")" "am__adminPanelTheme am__portal|||yes"
has "AM__… : refused, API Maker reads a small am" "$(AM_IP=203.0.113.7 AM__DATASTORE=$store installer "$resolved")" "AM__DATASTORE : API Maker reads its settings with a small am, am__<setting>"
out=$(AM_IP=203.0.113.7 am__redisInternal="$nodes"$'\n' installer "$resolved")
has "a value of two lines : refused" "$out" "am__redisInternal : its value has more than one line"
hasnt "  never its value" "$out" "Redis_Pass_123"
has "a value a .env can not hold as it is : refused" "$(AM_IP=203.0.113.7 am__x="'a\`b\\ " installer "$resolved")" "am__x : its value has ', \` and \" or \\ : API Maker's .env can not hold it as it is."
out=$(AM_IP=203.0.113.7 am__dataStore=$store am__redisInternal="$nodes" am__redisExternal="$nodes" installer 'resolve_settings && print_plan')
has "the plan : the data in MongoDB" "$out" "MongoDB (am__dataStore)"
has "  the logs of the APIs in SQLite on this server" "$out" "SQLite : $ROOT/root/api_maker_data/api_maker_logs.db (am__logs__dataStore names another store)"
has "  the Redis given, its nodes : none installed" "$out" "10.0.0.30:6379 (am__redisInternal) ; 10.0.0.30:6379 (am__redisExternal) : none installed on this server"
has "  the settings given" "$out" "am__dataStore, am__redisExternal, am__redisInternal : into $ROOT/root/config/.env as they are"
has "  the secrets of the servers of that data" "$out" "The servers that share this data (am__dataStore) need the same secrets"
hasnt "  never the password of the store" "$out" "Mongo_Pass_123"
hasnt "  nor the one of Redis" "$out" "Redis_Pass_123"
out=$(AM_IP=203.0.113.7 am__dataStore=$store AM_PASS_COMMUNICATION=c_123456789012345678901 AM_PASS_JWT=j_123456789012345678901 AM_PASS_DB_ENCRYPT_DECRYPT=d_234567890123456789012345678901 installer 'resolve_settings && print_plan')
hasnt "  the secrets given : nothing to say of them" "$out" "need the same secrets"
out=$(AM_IP=203.0.113.7 am__redisInternal="$nodes" installer 'resolve_settings && print_plan')
has "  the internal Redis only : the installer's for the external one" "$out" "redis:7.4-alpine in Docker, on 127.0.0.1:7479 and on Docker's network (the sandboxes) ; 10.0.0.30:6379 (am__redisInternal)"
out=$(AM_IP=203.0.113.7 installer 'resolve_settings && print_plan')
has "  none given : SQLite and its Redis" "$out" "SQLite inside API Maker : $ROOT/root/api_maker_data"
has "    its Redis" "$out" "redis:7.4-alpine in Docker, on 127.0.0.1:7479 and on Docker's network (the sandboxes)"
hasnt "    nothing more" "$out" "The logs of the APIs"
hasnt "    nothing given" "$out" "Settings given"

title "Yes or no, the swap"
equal "AM_ORACLE_CLIENT=No, AM_FIREWALL=0" "$(AM_IP=203.0.113.7 AM_ORACLE_CLIENT=No AM_FIREWALL=0 installer 'resolve_settings && echo "$ORACLE $FIREWALL"')" "no no"
has "AM_ORACLE_CLIENT=maybe : refused" "$(AM_IP=203.0.113.7 AM_ORACLE_CLIENT=maybe installer "$resolved")" "AM_ORACLE_CLIENT is yes or no, not 'maybe'"
has "AM_SWAP_MB=lots : refused" "$(AM_IP=203.0.113.7 AM_SWAP_MB=lots installer "$resolved")" "AM_SWAP_MB is 0 (the swap stays as it is) or 512 to 65536"
has "AM_SWAP_MB=100 : refused" "$(AM_IP=203.0.113.7 AM_SWAP_MB=100 installer "$resolved")" "not '100'"
equal "AM_SWAP_MB=0 and 2048 : taken" "$(AM_IP=203.0.113.7 AM_SWAP_MB=0 installer "$resolved" | cut -d'|' -f1)|$(AM_IP=203.0.113.7 AM_SWAP_MB=2048 installer "$resolved" | cut -d'|' -f1)" "builtin|builtin"

title "A fresh server only"
equal "a fresh server : taken" "$(installer 'check_fresh && echo "taken $EARLIER_RUN"')" "taken no"
mkdir -p "$ROOT/root/config"
printf 'state=installed\nversion=4.5.0\nat=2026-12-07T09:47:52Z\n' >"$ROOT/root/config/installer.state"
has "installed by the installer : refused" "$(installer 'check_fresh && echo taken')" "API Maker 4.5.0 is installed on this server already (2026-12-07T09:47:52Z)"
has "  the way to upgrade is said" "$(installer 'check_fresh && echo taken')" "upgrade API Maker from its admin panel (Deploy API Maker)"
fresh_root
for leftover in root/config/.env etc/systemd/system/api_maker_be.service root/projects/api_maker root/projects/sava_api_maker root/api_maker_data/api_maker.db root/docker-data/mongodb_api_maker/data/x root/docker-data/redis_api_maker/dump.rdb; do
    mkdir -p "$(dirname "$ROOT/$leftover")"
    touch "$ROOT/$leftover"
    out=$(installer 'check_fresh && echo taken')
    has "$leftover there, not by this installer : refused" "$out" "This server is not fresh"
    fresh_root
done

title "A run that did not end is done again"
mkdir -p "$ROOT/root/config" "$ROOT/root/api_maker_data"
printf 'state=installing\nat=2026-12-07T09:47:12Z\n' >"$ROOT/root/config/installer.state"
cat >"$ROOT/root/config/.env" <<'EOF'
am__redisInternal='{"nodes": [{port:7479, host:"127.0.0.1", pass: "RedisPass_123456789a"}]}'
am__passCommunication="c_123456789012345678901"
am__passJWT="j_1234567890123456789012345678901"
am__passDBEncryptDecrypt="d_234567890123456789012345678901" # 👈 32 characters
EOF
out=$(AM_IP=203.0.113.7 installer 'check_fresh && resolve_settings && echo "$EARLIER_RUN $PASS_COMMUNICATION $PASS_JWT $PASS_DB $REDIS_PASSWORD"')
has "taken, and said" "$out" "An earlier run of the installer did not end"
has "  its secrets and the password of its Redis stay" "$out" "yes c_123456789012345678901 j_1234567890123456789012345678901 d_234567890123456789012345678901 RedisPass_123456789a"
touch "$ROOT/root/api_maker_data/api_maker.db"
has "  another passDBEncryptDecrypt once API Maker started : refused" "$(AM_IP=203.0.113.7 AM_PASS_DB_ENCRYPT_DECRYPT=x_234567890123456789012345678901 installer 'check_fresh && resolve_settings && echo taken')" "is not the passDBEncryptDecrypt the earlier run wrote"
fake ss 'case "$*" in *":7479 )"*) echo "LISTEN 0 511 127.0.0.1:7479 0.0.0.0:* users:((\"redis-server\",pid=7,fd=6))" ;; *":80 )"*) echo "LISTEN 0 4096 *:80 *:* users:((\"caddy\",pid=8,fd=4))" ;; esac'
equal "  its Redis and its Caddy on their ports : taken" "$(AM_IP=203.0.113.7 installer 'check_fresh >/dev/null && resolve_settings && echo taken')" taken
has "  on a server where they are not its own : refused" "$(rm -f "$ROOT/root/config/installer.state" "$ROOT/root/config/.env"; rm -rf "$ROOT/root/api_maker_data"; AM_IP=203.0.113.7 installer 'resolve_settings && echo taken')" "Port 7479, for Redis (AM_REDIS_PORT), is taken by redis-server"
fake ss 'exit 0'
fresh_root

title "The server"
fake id 'echo 1000'
has "not root : refused" "$(installer 'check_server')" "Please run the installer as root"
unfake id
printf 'ID=debian\nVERSION_ID="12"\nPRETTY_NAME="Debian GNU/Linux 12"\n' >"$ROOT/etc/os-release"
has "Debian : refused" "$(installer 'check_server')" "The operating system is Debian GNU/Linux 12"
printf 'ID=ubuntu\nVERSION_ID="25.10"\nPRETTY_NAME="Ubuntu 25.10"\nVERSION_CODENAME=questing\n' >"$ROOT/etc/os-release"
has "Ubuntu 25.10 : a warning, it goes on" "$(installer 'check_server && echo goes-on')" "Ubuntu 25.10 is not verified"
fresh_root
fake uname 'case "$1" in -m) echo riscv64 ;; *) echo Linux ;; esac'
has "a RISC-V processor : refused" "$(installer 'check_server')" "The processor is riscv64"
fake uname 'case "$1" in -m) echo x86_64 ;; *) echo Linux ;; esac'
equal "x86-64 : x64" "$(installer 'check_server >/dev/null && echo $ARCH')" x64
fake uname 'case "$1" in -m) echo aarch64 ;; *) echo Linux ;; esac'
equal "aarch64 : arm64" "$(installer 'check_server >/dev/null && echo $ARCH')" arm64
fake ldd 'echo "ldd (Ubuntu GLIBC 2.31-0ubuntu9) 2.31"'
has "glibc 2.31 : refused" "$(installer 'check_server')" "glibc 2.31 : API Maker needs glibc 2.35 or newer"
unfake ldd
rmdir "$ROOT/run/systemd/system"
has "no systemd : refused" "$(installer 'check_server')" "systemd is not running on this server"
fresh_root
fake systemd-detect-virt 'echo lxc'
has "a container : said" "$(installer 'check_server')" ", a container"
fake systemd-detect-virt 'echo none; exit 1'
fake df 'echo "Filesystem 1024-blocks Used Available Capacity Mounted"; echo "/dev/vda1 10485760 1048576 9437184 10% /"'
has "a disk of 10 GB : a warning" "$(installer 'check_server')" "The disk has 10 GB : 20 GB or more is recommended"
fake df 'echo "Filesystem 1024-blocks Used Available Capacity Mounted"; echo "/dev/vda1 19400000 1048576 18000000 6% /"'
hasnt "a disk sold as 20 GB : no warning" "$(installer 'check_server')" "The disk has"
unfake df
out=$(installer 'check_server')
has "what the server is, in one line" "$out" "Ubuntu 24.04 (noble), aarch64"
unfake uname

finish
