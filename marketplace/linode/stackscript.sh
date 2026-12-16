#!/bin/bash
# API Maker on a new Linode : the official installer of API Maker v4 (https://apimaker.dev/v4/install.sh), run at the
# first boot with the fields below. Every field is optional : without any, API Maker answers on http://<IP of the
# Linode> with the free 7-day trial.
#
# A cluster : Linodes of this StackScript with the same MongoDB, Redis and three secrets (the fields "Cluster"), a name
# and a license key each, behind a load balancer whose URL is the "Public URL". Each one keeps API Maker's data in that
# MongoDB, and its cache, events and schedulers in that Redis : the installer installs neither.
#
# <UDF name="AM_LICENSE_KEY" label="License key" default="" example="Leave empty for the free 7-day trial : no card, nothing to request. Paste a key later in the admin panel. A cluster : one key per server." />
# <UDF name="AM_API_DOMAIN" label="Domain of the APIs, for HTTPS by Let's Encrypt" default="" example="api.example.com : point its A record to the IP of this Linode. Empty : HTTP on the IP." />
# <UDF name="AM_PANEL_DOMAIN" label="Domain of the admin panel" default="" example="admin.example.com. Empty : the built-in web server serves the admin panel on the domain of the APIs." />
# <UDF name="AM_WS_DOMAIN" label="Domain of the web sockets" default="" example="Empty : the domain of the APIs." />
# <UDF name="AM_SSL" label="HTTPS" oneOf="auto,ip,no" default="auto" example="auto : HTTPS when a domain is given. ip : HTTPS on the IP of the Linode, without a domain (built-in web server). no : HTTP." />
# <UDF name="AM_SKIP_DNS_CHECK" label="Take domains which do not point to this Linode yet" oneOf="yes,no" default="yes" example="yes : the certificates are issued once the A records point here." />
# <UDF name="AM_PROXY" label="Web server on ports 80 and 443" oneOf="builtin,caddy,none" default="builtin" example="builtin : API Maker's own web server. caddy : Caddy (needs a domain for the admin panel). none : API Maker on its own ports (a cluster : the load balancer in front does HTTPS)." />
# <UDF name="AM_VERSION" label="Version of API Maker" default="latest" example="latest, or a version like 4.5.0" />
# <UDF name="AM_SERVER_NAME" label="Name of this server in the admin panel" default="primary" example="2 to 64 letters, digits, '.', '_' or '-'. A cluster : one name each (api-1, api-2...)." />
# <UDF name="AM_ORACLE_CLIENT" label="Oracle Instant Client, for Oracle databases" oneOf="yes,no" default="yes" />
# <UDF name="AM_SWAP_MB" label="Swap in MB" default="" example="Empty : 2 GB a core, 16 GB at most. 0 : the swap stays as it is." />
# <UDF name="AM_DB_ENCRYPT_PASSWORD" label="passDBEncryptDecrypt : the same on every server of a cluster, or the one of the DEV server" default="" example="32 characters (a-z, A-Z, 0-9, _). A QA, UAT or PROD server of a project takes the passDBEncryptDecrypt of its DEV server. Empty : a new one." />
# <UDF name="AM_MONGODB_URL_WITH_PASSWORD" label="Cluster : MongoDB of API Maker's data, shared by every server" default="" example="mongodb://api_maker:PASSWORD@10.0.0.20:27017/api_maker?authSource=admin : a replica set, on the private network. Empty : SQLite on this Linode." />
# <UDF name="AM_REDIS_ADDRESS" label="Cluster : Redis shared by every server, host:port" default="" example="10.0.0.30:6379, on the private network (API Maker reaches Redis without TLS). Empty : Redis in Docker on this Linode." />
# <UDF name="AM_REDIS_PASSWORD" label="Cluster : the password of that Redis" default="" />
# <UDF name="AM_JWT_PASSWORD" label="Cluster : passJWT, the same on every server" default="" example="20 characters or more (a-z, A-Z, 0-9, _), ex : openssl rand -hex 16. Empty : a new one." />
# <UDF name="AM_COMMUNICATION_PASSWORD" label="Cluster : passCommunication, the same on every server" default="" example="20 characters or more (a-z, A-Z, 0-9, _), ex : openssl rand -hex 16. Empty : a new one." />
# <UDF name="AM_PUBLIC_URL" label="Public URL of the APIs, with a load balancer in front" default="" example="https://api.example.com : where browsers reach the APIs and their web sockets. Empty : this Linode." />
# <UDF name="AM_MORE_SETTINGS" label="More settings : of API Maker (am__...) or of the installer (AM_...)" default="" example="am__logs__maxLogsCount=50000 am__logs__dataStore='mongodb://...' : name=value, quoted as in a shell. They win over the fields above." />

INSTALLER_URL=https://apimaker.dev/v4/install.sh
LOG=/var/log/stackscript.log
MOTD=/etc/motd

# Everything said goes to the log, and to the Lish console of the Linode while it runs.
if [ -w /dev/ttyS0 ]; then
    exec > >(tee -a "$LOG" /dev/ttyS0) 2>&1
else
    exec > >(tee -a "$LOG") 2>&1
fi

export HOME=/root
export DEBIAN_FRONTEND=noninteractive
cd /root || exit 1

motd() { printf '\n  API Maker : %s\n\n' "$1" >"$MOTD"; }
motd "being installed now. Follow it : tail -f $LOG"

# stop WHY : a field can not be used : nothing is installed (said in the log, on the console and in /etc/motd).
stop() {
    echo "API Maker on Linode : $1"
    motd "not installed : $1. See $LOG"
    exit 1
}

# The fields, as the variables of the installer : the empty ones left out, so the installer takes its defaults.
# (Linode names them as the fields ; their lower-case names are read too.)
field() {
    local name=$1 lower=${1,,}
    local value=${!name:-${!lower:-}}
    printf '%s' "$value"
}
# taken FIELD... : the fields read into other variables : gone from the environment of the installer.
taken() {
    local name
    for name in "$@"; do unset "$name" "${name,,}"; done
}
for name in AM_LICENSE_KEY AM_API_DOMAIN AM_PANEL_DOMAIN AM_WS_DOMAIN AM_SKIP_DNS_CHECK AM_PROXY AM_VERSION \
    AM_SERVER_NAME AM_ORACLE_CLIENT AM_SWAP_MB; do
    value=$(field "$name")
    if [ -n "$value" ]; then export "$name=$value"; else unset "$name"; fi
done
# auto : the installer decides (HTTPS when a domain is given).
value=$(field AM_SSL)
if [ -n "$value" ] && [ "$value" != auto ]; then export AM_SSL="$value"; else unset AM_SSL; fi

# The fields of secrets are named "password" so that Linode hides what is typed : the secrets of API Maker, the same on
# every server of a cluster (the installer checks them).
secret() {
    local value
    value=$(field "$1")
    taken "$1"
    if [ -n "$value" ]; then export "$2=$value"; fi
}
secret AM_DB_ENCRYPT_PASSWORD AM_PASS_DB_ENCRYPT_DECRYPT
secret AM_JWT_PASSWORD AM_PASS_JWT
secret AM_COMMUNICATION_PASSWORD AM_PASS_COMMUNICATION

# json_text TEXT : TEXT in a string of JSON (\ and " escaped).
json_text() {
    local text=${1//\\/\\\\}
    printf '%s' "${text//\"/\\\"}"
}

# A cluster : the settings of API Maker itself (am__...), which the installer writes as they are into its .env. With the
# MongoDB and the Redis given, it installs neither.
value=$(field AM_MONGODB_URL_WITH_PASSWORD)
taken AM_MONGODB_URL_WITH_PASSWORD
if [ -n "$value" ]; then
    case "$value" in
        mongodb://* | mongodb+srv://*) export am__dataStore="$value" ;;
        *) stop "the MongoDB of the cluster is a URL mongodb://... or mongodb+srv://..." ;;
    esac
fi
address=$(field AM_REDIS_ADDRESS)
password=$(field AM_REDIS_PASSWORD)
taken AM_REDIS_ADDRESS AM_REDIS_PASSWORD
if [ -n "$address" ]; then
    host=${address%:*}
    port=${address##*:}
    if [ "$host" = "$address" ] || [ -z "$host" ] || ! [[ "$port" =~ ^[0-9]{1,5}$ ]] || [ "$((10#$port))" -lt 1 ] || [ "$((10#$port))" -gt 65535 ]; then
        stop "the Redis of the cluster is host:port (ex : 10.0.0.30:6379), not '$address'"
    fi
    # (one Redis for both : the internal one of API Maker and the cache of the APIs)
    nodes="{\"nodes\": [{\"host\": \"$(json_text "$host")\", \"port\": $((10#$port)), \"pass\": \"$(json_text "$password")\"}]}"
    export am__redisInternal="$nodes" am__redisExternal="$nodes"
elif [ -n "$password" ]; then
    stop "the password of the Redis of the cluster is given without its host:port"
fi
value=$(field AM_PUBLIC_URL)
taken AM_PUBLIC_URL
if [ -n "$value" ]; then
    case "$value" in
        http://* | https://*) export BE_HOST_PORT="${value%/}" ;;
        *) stop "the public URL starts with https:// or http://, not '$value'" ;;
    esac
fi

# More settings : name=value words, quoted as in a shell, read by Python's shlex (nothing of them is run) ; each one goes
# to the installer as it is, after the fields above.
value=$(field AM_MORE_SETTINGS)
taken AM_MORE_SETTINGS
if [ -n "$value" ]; then
    command -v python3 >/dev/null 2>&1 || stop "the more settings need python3 to be read"
    list=$(mktemp) || stop "no temporary file for the more settings"
    if ! AM_WORDS="$value" python3 -I -c 'import os, shlex, sys; sys.stdout.write("".join(w + "\0" for w in shlex.split(os.environ["AM_WORDS"])))' >"$list" 2>/dev/null; then
        rm -f "$list"
        stop "the more settings are not words of a shell (a quote not closed ?)"
    fi
    words=()
    mapfile -d '' -t words <"$list"
    rm -f "$list"
    for word in "${words[@]}"; do
        name=${word%%=*}
        if [ "$name" = "$word" ] || ! [[ "$name" =~ ^(am__[A-Za-z0-9_]+|AM_[A-Z0-9_]+|BE_HOST_PORT|uniqueServerId)$ ]]; then
            stop "the more settings are name=value, a setting of API Maker (am__..., BE_HOST_PORT, uniqueServerId) or of the installer (AM_...) : not '$name'"
        fi
        export "$name=${word#*=}"
    done
    unset words word
fi

# A server of a cluster (its data or its Redis shared) : the ID of its Linode tells it from the others. API Maker tells
# them apart by the name of their machine otherwise, and Linode names some of them localhost.
if [ -n "${am__dataStore:-}${am__mongo_db_connection:-}${am__redisInternal:-}${am__redisInternal__nodes:-}" ] &&
    [ -z "${uniqueServerId:-}" ] && [ -n "${LINODE_ID:-}" ]; then
    export uniqueServerId="linode-$LINODE_ID"
fi
if [ -n "${uniqueServerId:-}" ]; then echo "API Maker on Linode : a server of a cluster, uniqueServerId $uniqueServerId"; fi
unset value address password host port nodes list name

# The settings kept for a run again by hand (root only : the license key, the secrets and the URLs may be in it).
SETTINGS=/root/api_maker_linode.env
(
    umask 077
    for name in $(compgen -e | grep -E '^(AM_[A-Z0-9_]+|am__[A-Za-z0-9_]+|BE_HOST_PORT|uniqueServerId)$'); do
        printf 'export %s=%q\n' "$name" "${!name}"
    done >"$SETTINGS"
) || true

echo "API Maker on Linode : downloading $INSTALLER_URL"
if ! curl -fsSL --retry 10 --retry-delay 3 --retry-all-errors --connect-timeout 15 -o /root/install.sh "$INSTALLER_URL"; then
    motd "the installer could not be downloaded from $INSTALLER_URL. See $LOG"
    echo "The installer could not be downloaded from $INSTALLER_URL."
    exit 1
fi

bash /root/install.sh
status=$?

if [ "$status" = 0 ]; then
    motd "installed. The admin panel, its URL and its default users : the end of $LOG"
else
    motd "the installation stopped (exit $status). See $LOG ; run it again : . $SETTINGS && bash /root/install.sh"
fi
exit "$status"
