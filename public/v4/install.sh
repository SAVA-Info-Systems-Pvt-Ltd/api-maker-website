#!/usr/bin/env bash
# ======================================================================================================================
#  API Maker v4 installer : API Maker (api_maker_be_rust) on a fresh Ubuntu server, in one command, without a question.
#
#    curl -fsSL https://apimaker.dev/v4/install.sh | sudo bash
#    curl -fsSL https://apimaker.dev/v4/install.sh | sudo AM_LICENSE_KEY=YOUR_KEY AM_API_DOMAIN=api.example.com AM_PANEL_DOMAIN=admin.example.com bash
#
#  Run it as root on a fresh Ubuntu 22.04, 24.04 or 26.04 server (x86-64 or ARM64). It installs, all at once : swap and
#  the settings of the kernel for many connections (the clients of the web sockets), Docker (the sandboxes of the code
#  of the accounts), Redis in Docker, the Oracle Instant Client, API Maker run by systemd as the service api_maker_be
#  (its data in SQLite, inside API Maker), and in front of it API Maker's built-in web server (or Caddy) with HTTPS.
#  Then API Maker upgrades itself from its admin panel (Deploy API Maker). A server where API Maker is installed already
#  is refused ; a run that did not end can be started again.
#
#  Settings : variables of the environment, all optional (ex : AM_PROXY=caddy AM_SWAP_MB=4096 bash install.sh).
#    AM_VERSION=latest|<x.y.z>       the version of API Maker (latest)
#    AM_LICENSE_KEY=<key>            the license key (without one : the free 7-day trial)
#    AM_PACKAGE=<file or URL>        a release archive (.tar.gz, or the .tgz of npm) instead of the download
#    AM_IP=<address>                 the public IPv4 address of this server (found by itself)
#    AM_PROXY=builtin|caddy|none     what answers on ports 80 and 443 : API Maker's built-in web server (builtin, the
#                                    default), Caddy (caddy), or nothing : API Maker answers on its own ports (none)
#    AM_API_DOMAIN=<domain>          HTTPS with Let's Encrypt : the domain of the APIs (none : HTTP on the address)
#    AM_WS_DOMAIN=<domain>           the domain of the web sockets (the one of the APIs)
#    AM_PANEL_DOMAIN=<domain>        the domain of the admin panel (needed with Caddy ; without it the built-in web
#                                    server serves everything on the domain of the APIs)
#    AM_SSL=yes|no|ip                HTTPS : with the domains above (yes when they are given), or on the address of the
#                                    server without a domain (ip, AM_PROXY=builtin)
#    AM_SKIP_DNS_CHECK=yes           take domains which do not point to this server yet
#    AM_API_PORT / AM_PANEL_PORT     the ports of API Maker : APIs and web sockets (38246), admin panel (4626)
#    AM_REDIS_PORT                   the port of Redis, on 127.0.0.1 and on Docker's network (docker0) for the sandboxes
#                                    of API Maker (7479)
#    AM_SWAP_MB=<MB>|0               the swap of the server (2 GB a core, 16 GB at most ; 0 : left as it is)
#    AM_ORACLE_CLIENT=yes|no         the Oracle Instant Client, for instances of Oracle (yes)
#    AM_FIREWALL=yes|no              with ufw on : let in the ports API Maker answers on ; with ufw : let the sandboxes
#                                    of API Maker (docker0) reach Redis (yes)
#    AM_SERVER_NAME=<name>           the name of this server in the admin panel (primary)
#    AM_PASS_COMMUNICATION, AM_PASS_JWT, AM_PASS_DB_ENCRYPT_DECRYPT : the secrets of API Maker (new random ones). A
#                                    QA, UAT or PROD server of a project takes the passDBEncryptDecrypt of its DEV server.
#    AM_SHOW_SECRETS=yes             print the passwords and the secrets at the end (they are in ~/config/.env)
#    AM_NPM_REGISTRY, AM_NPM_SCOPE   where the releases are read (https://registry.npmjs.org, @sava-info-systems)
#    AM_IMAGE=aws|gcp|azure          an image of a server (aws : an AMI for AWS Marketplace ; gcp : a Compute Engine
#                                    image for Google Cloud Marketplace ; azure : a generalized image of an Azure
#                                    virtual machine for Microsoft Marketplace), not an installation : all is installed, and
#                                    nothing of one server is in it. API Maker does not start here, no secret and no
#                                    password is made, no swap, license.txt names the marketplace, and the SSH keys,
#                                    shell histories and logs of this server leave it. Each server made from the image
#                                    makes its own at its first start (the service api_maker_first_boot runs this
#                                    installer again, with AM_FIRST_BOOT=yes) : the secrets of API Maker, the password
#                                    of Redis, the first password of the default users (aws : the ID of its EC2
#                                    instance ; gcp : the password its deployment put in the metadata of its VM, else
#                                    the ID of the VM ; azure : the ID of its virtual machine, vmId ; changed at the
#                                    first sign in), its swap and kernel ; then API
#                                    Maker starts. Run it from a file (it copies itself into the image), as the last
#                                    step before the image : curl -fsSLo install.sh https://apimaker.dev/v4/install.sh
#    AM_PASSWORD_METADATA=<key>      gcp : the key of the metadata of the VM which holds the first password of the
#                                    default users, as the deployment of Google Cloud Marketplace writes it
#                                    (admin-password)
#
#  The settings of API Maker itself : every variable named as API Maker names them, am__<setting> (and BE_HOST_PORT,
#  uniqueServerId), goes as it is into its settings (~/config/.env), in the place of the line the installer would write
#  for it : any setting of API Maker, of today or of a later version, needs nothing more of the installer. Every setting :
#  https://docs.apimaker.dev/v4/docs/am-resources/api-maker-configurations.html. Ex : the data of API Maker in MongoDB
#  and its Redis on other servers (no Redis is installed on this one then) :
#    curl -fsSL https://apimaker.dev/v4/install.sh | sudo \
#      am__dataStore='mongodb://api_maker:PASSWORD@10.0.0.20:27017/api_maker?authSource=admin&replicaSet=rs0' \
#      am__redisInternal='{"nodes": [{"host": "10.0.0.30", "port": 6379, "pass": "PASSWORD"}]}' \
#      am__redisExternal='{"nodes": [{"host": "10.0.0.30", "port": 6379, "pass": "PASSWORD"}]}' bash
#  The logs of the APIs stay in SQLite on this server unless am__logs__dataStore names their store ; the servers that
#  share the data take the same secrets (AM_PASS_…). The installer sets these itself : the ports (AM_API_PORT,
#  AM_PANEL_PORT), the name (AM_SERVER_NAME), the secrets (AM_PASS_…), its files (am__logFilePath,
#  am__adminPanel__folder, am__edge__folder).
#
#  Logs of the installer : ~/logs/install/<time>/. Settings of API Maker : ~/config/.env.
#
#  More servers, a cluster, clustered databases, upgrades and the health of every server, from your computer : API Maker
#  Launchpad, the free desktop app for macOS, Windows and Linux (https://apimaker.dev/download).
# ======================================================================================================================

# ---------------------------------------------------------------------------------------------------- constants

readonly AM_MAJOR=4
readonly DEFAULT_API_PORT=38246      # the APIs and the web sockets, on one port
readonly DEFAULT_PANEL_PORT=4626     # the admin panel, served by API Maker itself
readonly DEFAULT_REDIS_PORT=7479
readonly REDIS_IMAGE=redis:7.4-alpine # the Redis API Maker Launchpad installs
readonly PROXY_API_PORT=8080         # without HTTPS : the APIs behind the web server in front of API Maker
readonly PROXY_WS_PORT=8081          # without HTTPS : the web sockets behind it (the same port of API Maker)
readonly REDIS_CONTAINER=redis_api_maker
readonly COMPOSE_PROJECT=api_maker
readonly SERVICE=api_maker_be
readonly LOGROTATE_SERVICE=api_maker_logrotate
readonly CADDY_VERSION=2.10.2        # used when the latest version can not be read
readonly DOCKER_REPO=https://download.docker.com/linux/ubuntu
# The Oracle Instant Client, the latest one Oracle publishes, from Oracle itself (as API Maker Launchpad downloads it).
readonly ORACLE_X64_URL="https://download.oracle.com/otn_software/linux/instantclient/instantclient-basic-linuxx64.zip"
readonly ORACLE_ARM64_URL="https://download.oracle.com/otn_software/linux/instantclient/instantclient-basic-linux-arm64.zip"
readonly LICENSE_CORE_URL="https://sava.be.apimaker.dev/api/custom-api/admin/am-cloud/license/get-license-core"
readonly LICENSE_RESET_URL="https://sava.be.apimaker.dev/api/custom-api/admin/am-cloud/license/reset-mac-address-of-license"
readonly KEEP_RELEASES=3             # versions kept in releases/ (the running one among them)
readonly KEEP_RUNS=10                # folders of logs of the installer
# Swap, as API Maker Launchpad gives it : 2 GB a core, 16 GB at most, and the disk keeps 4 GB free beside it.
readonly SWAP_PER_CORE_MB=2000
readonly SWAP_MAX_MB=16384
readonly SWAP_DISK_LEFT_MB=4096
# Docker : the logs of each container rotated (3 × 10 MB), the containers kept running while Docker itself restarts
# (an upgrade of Docker). The same settings as API Maker Launchpad.
readonly DOCKER_SETTINGS='{"live-restore":true,"log-driver":"json-file","log-opts":{"max-file":"3","max-size":"10m"}}'
# What the installer runs with (pigz and xz-utils : Docker unpacks images faster with them).
readonly BASE_PACKAGES="curl ca-certificates jq tar gzip unzip openssl logrotate iproute2 procps util-linux pigz xz-utils"
# The packages of Docker, from its repository (docker.com).
readonly DOCKER_PACKAGES="docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin iptables"
# The lists apt reads for the software centres (AppStream) and command-not-found : a sixth of the lists of Ubuntu, and
# the installer needs none of them. Its updates leave them as they are ; the next update of the server reads them.
readonly APT_SKIPPED_LISTS="DEP-11 DEP-11-icons-small DEP-11-icons DEP-11-icons-hidpi DEP-11-icons-large DEP-11-icons-large-hidpi CNF"
# API Maker Launchpad : the desktop app that sets servers up from a computer, said in a box at the end.
readonly LAUNCHPAD_URL=https://apimaker.dev/download
readonly BOX_WIDTH=70
# An image (AM_IMAGE) : the service that runs the installer at the first start of each server made from it ; the first
# line of license.txt of an image of AWS Marketplace (API Maker asks AWS License Manager, never a license server of its
# own), and of Google Cloud Marketplace (API Maker checks the identity of its VM, which Google signs) ; the metadata
# service of EC2 (the ID of the instance, its addresses), and the metadata server of Compute Engine (the ID of the VM,
# its addresses, the password its deployment gives it). Microsoft Marketplace : API Maker checks the attested document
# of its virtual machine, which Microsoft signs (its plan : hourly, or a key of API Maker on the plan BYOL) ; the
# Instance Metadata Service of Azure (the ID of the virtual machine, its addresses).
readonly FIRST_BOOT_SERVICE=api_maker_first_boot
readonly AWS_LICENSE_KEY=____aws_marketplace____
readonly GCP_LICENSE_KEY=____gcp_marketplace____
readonly IMDS_URL=http://169.254.169.254
readonly GCE_METADATA_URL=http://169.254.169.254/computeMetadata/v1
readonly AZURE_LICENSE_KEY=____azure_marketplace____
readonly AZURE_METADATA_URL=http://169.254.169.254/metadata/instance
readonly AZURE_METADATA_VERSION=2021-02-01
# What api_maker_be holds when it confirms its license with that cloud, looked for before an image is made of it : the
# fingerprint of the key it gives AWS License Manager, the licenses it asks the identity of its VM for, the attested
# document of its virtual machine. Not the keys of license.txt above : the server only compares them, and an optimized
# build keeps no copy of them in one piece. Each release of API Maker checks its servers for these lines (release.sh).
readonly AWS_SERVER_MARK='aws:294406891311:AWS/Marketplace:issuer-fingerprint'
readonly GCP_SERVER_MARK='&format=full&licenses=TRUE'
readonly AZURE_SERVER_MARK='/metadata/attested/document?api-version='
# The settings of API Maker a person gives the installer, named as API Maker reads them in its .env : am__<setting> (any
# one, "__" between its levels : am__logs__maxLogsCount), and these few it reads without the prefix.
readonly API_MAKER_NAMES='BE_HOST_PORT logFilePath uniqueServerId'
# The ones the installer writes itself, from its own settings (AM_…) or for its files : a setting given is none of them,
# no object that holds one of them, and no part of one.
readonly INSTALLER_SETTINGS='am__port am__adminPanel__port am__adminPanel__folder am__serverName am__logFilePath logFilePath am__edge__folder am__passCommunication am__passJWT am__passDBEncryptDecrypt'

# The files the installer writes, everywhere it writes them (plain variables : the tests point them into a folder).
# shellcheck disable=SC2120 # (the tests give it the home folder of their server)
set_paths() {
    HOME_DIR=${1:-${HOME:-/root}}
    APP_ROOT="$HOME_DIR/projects/api_maker"     # uploads, license.txt : what stays from one version to the next
    RELEASES="$APP_ROOT/releases"               # one folder per version (Deploy API Maker of the admin panel adds them)
    CURRENT="$APP_ROOT/current"                 # the version that runs
    CONFIG="$HOME_DIR/config"
    ENV_FILE="$CONFIG/.env"
    STATE_FILE="$CONFIG/installer.state"        # installing, then installed : what the installer did here
    SERVICE_FOLDER="$CONFIG/api_maker"
    # An image (AM_IMAGE) : the installer and the settings the first start of each server made from it runs with ; the
    # default users of that server, their first password ; how to sign in the first time.
    IMAGE_DIR="$SERVICE_FOLDER/image"
    DEFAULT_USERS_FILE="$CONFIG/default-users.json"
    FIRST_SIGN_IN_FILE="$CONFIG/first-sign-in.txt"
    CADDYFILE="$CONFIG/Caddyfile"
    REDIS_COMPOSE="$CONFIG/redis_api_maker.yml"
    # API Maker's built-in web server : the folder of its settings (edge next to the .env, where API Maker looks for it).
    EDGE_DIR="$CONFIG/edge"
    EDGE_FILE="$EDGE_DIR/edge.json"
    EDGE_STATUS="$EDGE_DIR/edge.status.json"
    # API Maker's data (SQLite) : outside the folder of a release, which an upgrade replaces.
    DATA_DIR="$HOME_DIR/api_maker_data"
    LOGS="$HOME_DIR/logs"
    LOG_FILE="$LOGS/api_maker_be.txt"
    DOCKER_DATA="$HOME_DIR/docker-data"
}
set_paths
SYSTEMD_DIR=/etc/systemd/system
SYSCTL_FILE=/etc/sysctl.d/90-api-maker.conf
MODULES_FILE=/etc/modules-load.d/api-maker.conf
MODPROBE_FILE=/etc/modprobe.d/api-maker.conf
TLS_MODULE_FILE=/etc/modules-load.d/api-maker-tls.conf
SWAP_FILE=/var/swap.img
FSTAB=/etc/fstab
OS_RELEASE=/etc/os-release
PROC=/proc
DOCKER_DAEMON_JSON=/etc/docker/daemon.json
DOCKER_KEYRING=/etc/apt/keyrings/docker.asc
DOCKER_SOURCE=/etc/apt/sources.list.d/docker.list
DOCKER_APT=/var/cache/apt/api-maker-docker              # the lists and the packages of Docker, while it installs
APT_SOURCES=/etc/apt
ORACLE_FOLDER=/opt/oracle/instantclient
ORACLE_LDCONF=/etc/ld.so.conf.d/oracle-instantclient.conf
CADDY_BIN=/usr/bin/caddy
SYSTEMD_RUN=/run/systemd/system                         # there when systemd runs the server
SYSTEMD_UNITS="/lib/systemd/system /usr/lib/systemd/system" # where packages put their units (caddy.service)
SYS=/sys
LIB=/usr/lib                                            # the libraries of the system (libaio)
# What an image (AM_IMAGE) takes away of the server it is made on.
HOMES=/home
SSH_DIR=/etc/ssh
MACHINE_ID=/etc/machine-id
DBUS_MACHINE_ID=/var/lib/dbus/machine-id
VAR_LOG=/var/log

# ---------------------------------------------------------------------------------------------------- output

if [ -t 1 ]; then
    C_RED=$'\e[31m'; C_GREEN=$'\e[32m'; C_YELLOW=$'\e[33m'; C_CYAN=$'\e[36m'; C_BOLD=$'\e[1m'; C_DIM=$'\e[2m'
    C_UNDERLINE=$'\e[4m'; C_OFF=$'\e[0m'
else
    C_RED=''; C_GREEN=''; C_YELLOW=''; C_CYAN=''; C_BOLD=''; C_DIM=''; C_UNDERLINE=''; C_OFF=''
fi
RUN_DIR=''          # the folder of this run : its log, the log of each job (~/logs/install/<time>)
INSTALL_LOG=/dev/null
IN_JOB=0            # 1 in a job : a failure ends the job, the installer decides
JOB_NAME=''

ok() { printf '✅  %s\n' "$*"; }
info() { printf '🔶  %s\n' "$*"; }
note() { printf '👉  %s\n' "$*"; }
warn() {
    printf '%s⚠️   %s%s\n' "$C_YELLOW" "$*" "$C_OFF"
    # Said again at the end : the output of a run nobody watches is read from its end.
    if [ -n "$RUN_DIR" ] && [ -d "$RUN_DIR" ]; then
        printf '%s\n' "$*" >>"$RUN_DIR/warnings"
        if [ -n "$JOB_NAME" ]; then printf '%s\n' "$*" >>"$RUN_DIR/$JOB_NAME.warnings"; fi
    fi
    return 0
}
section() { printf '\n%s———— %s ————%s\n' "$C_CYAN" "$*" "$C_OFF"; }
fail() {
    printf '\n%s❌  %s%s\n' "$C_RED" "$*" "$C_OFF" >&2
    if [ "$IN_JOB" = 1 ]; then exit 1; fi
    stop_jobs
    if [ -n "$RUN_DIR" ]; then printf '    The logs of the installer : %s\n' "$RUN_DIR" >&2; fi
    exit 1
}
on_error() {
    local status=$? line=$1
    if [ "$IN_JOB" = 1 ]; then exit "$status"; fi
    stop_jobs
    printf '\n%s❌  The installer stopped at line %s (exit %s).%s\n' "$C_RED" "$line" "$status" "$C_OFF" >&2
    if [ -n "$RUN_DIR" ]; then printf '    The logs of the installer : %s\n' "$RUN_DIR" >&2; fi
    exit "$status"
}
on_signal() {
    trap - INT TERM
    stop_jobs
    printf '\n%s❌  Stopped. Run the installer again to finish the installation.%s\n' "$C_RED" "$C_OFF" >&2
    exit 130
}
# A command whose failure is an answer, not an error : its output, empty when it failed.
try() { "$@" 2>/dev/null || true; }

# The header of this file, from its first line of = to the next one.
usage() {
    local file=${BASH_SOURCE[0]:-$0}
    if [ ! -f "$file" ]; then echo "The settings of the installer : the header of https://apimaker.dev/v4/install.sh"; return 0; fi
    awk 'NR > 2 && /^# =+$/ { exit } NR > 2 { print }' "$file" | sed -E 's/^#( {1,2})?//'
}

# ---------------------------------------------------------------------------------------------------- jobs

# Everything that can be done at once is a job : a function run in the background, its output in its own log
# ($RUN_DIR/<name>.log), its exit status in <name>.exit, what it says of itself (job_said) in <name>.said. A job that
# needs what another one makes waits for it (wait_ready). The installer waits for every job (await_jobs), then
# writes the settings of API Maker and starts it.
declare -A JOB_TITLE=() JOB_STARTED=() JOB_RUNNING=()
JOB_NAMES=()
TICKER_PID=''

job() {
    local name=$1 title=$2
    shift 2
    JOB_TITLE[$name]=$title
    JOB_STARTED[$name]=$SECONDS
    JOB_NAMES+=("$name")
    {
        # (the lock of the run stays with the installer alone : a process a job leaves behind never keeps it)
        exec 9>&-
        set +e
        trap - ERR INT TERM EXIT
        (
            JOB_NAME=$name
            IN_JOB=1
            set -Eeuo pipefail
            trap 'printf "%s, line %s : %s (exit %s)\n" "$JOB_NAME" "$LINENO" "$BASH_COMMAND" "$?" >&2' ERR
            "$@"
        ) >"$RUN_DIR/$name.log" 2>&1 </dev/null
        # (whole or not there : the ones waiting read it)
        printf '%s' "$?" >"$RUN_DIR/$name.exit.part" && mv -f "$RUN_DIR/$name.exit.part" "$RUN_DIR/$name.exit"
    } &
    JOB_RUNNING[$!]=$name
}

# job_said TEXT : the line the installer prints for this job once it ends well.
job_said() { printf '%s' "$*" >"$RUN_DIR/$JOB_NAME.said"; }

# say_ready NAME : what waits for NAME goes on.
say_ready() { : >"$RUN_DIR/$1.ready"; }

# wait_ready NAME JOB : waits until NAME is ready ; fails when JOB, which makes it ready, ended without it.
wait_ready() {
    local name=$1 from=$2
    until [ -f "$RUN_DIR/$name.ready" ]; do
        if [ -f "$RUN_DIR/$from.exit" ]; then
            [ -f "$RUN_DIR/$name.ready" ] && return 0
            echo "waited for '$name' : the job '$from' ended without it" >&2
            return 1
        fi
        sleep 0.1
    done
}

# wait_job_end JOB : waits until JOB ended, however it ended.
wait_job_end() { until [ -f "$RUN_DIR/$1.exit" ]; do sleep 0.1; done; }

# Every 20 seconds, which jobs still work : a run without a line for a minute looks stuck.
start_ticker() {
    (
        exec 9>&-
        trap - ERR INT TERM EXIT
        set +e
        local started=$SECONDS name busy
        while sleep 20; do
            busy=''
            for name in "${JOB_NAMES[@]}"; do
                [ -f "$RUN_DIR/$name.exit" ] || busy="${busy:+$busy, }${JOB_TITLE[$name]}"
            done
            [ -n "$busy" ] || exit 0
            printf '%s⏳  %s s : %s…%s\n' "$C_DIM" "$((SECONDS - started))" "$busy" "$C_OFF"
        done
    ) &
    TICKER_PID=$!
}
# (its sleep too : left behind, it would hold the output of the installer open for 20 seconds, ssh and pipes waiting)
stop_ticker() {
    if [ -n "$TICKER_PID" ]; then
        kill_tree "$TICKER_PID"
        wait "$TICKER_PID" 2>/dev/null || true
        TICKER_PID=''
    fi
    return 0
}

# kill_tree PID : a process and every process it started.
kill_tree() {
    local child
    for child in $(pgrep -P "$1" 2>/dev/null || true); do kill_tree "$child"; done
    kill -TERM "$1" 2>/dev/null || true
}
# The jobs still running stop (Ctrl-C, or the installer stops), with what they started.
stop_jobs() {
    stop_ticker
    local pid
    for pid in "${!JOB_RUNNING[@]}"; do kill_tree "$pid"; done
    return 0
}

# report_job NAME STATUS : the line of a job that ended, and its warnings.
report_job() {
    local name=$1 status=$2 took said line
    took=$((SECONDS - JOB_STARTED[$name]))
    said=$(cat "$RUN_DIR/$name.said" 2>/dev/null || true)
    if [ "$status" = 0 ]; then
        ok "${said:-${JOB_TITLE[$name]}} ${C_DIM}(${took} s)${C_OFF}"
    else
        printf '%s❌  %s failed (exit %s, %s s)%s\n' "$C_RED" "${JOB_TITLE[$name]}" "$status" "$took" "$C_OFF"
    fi
    if [ -f "$RUN_DIR/$name.warnings" ]; then
        while IFS= read -r line; do printf '%s⚠️   %s%s\n' "$C_YELLOW" "$line" "$C_OFF"; done <"$RUN_DIR/$name.warnings"
    fi
    return 0
}

# await_jobs : every job started ends ; each one is said as it ends. When one failed, the end of its log is shown and
# the installer stops once the others are over too (none is stopped half way : apt would be left broken). A job ended
# when its exit file is there, or its process is gone (stopped) : `wait -n` can not tell the jobs that end at the same
# moment (bash forgets them).
await_jobs() {
    local pid name status failed=() ended
    while [ "${#JOB_RUNNING[@]}" -gt 0 ]; do
        ended=0
        for pid in "${!JOB_RUNNING[@]}"; do
            name=${JOB_RUNNING[$pid]}
            if [ ! -f "$RUN_DIR/$name.exit" ] && kill -0 "$pid" 2>/dev/null; then continue; fi
            wait "$pid" 2>/dev/null || true
            unset "JOB_RUNNING[$pid]"
            status=$(cat "$RUN_DIR/$name.exit" 2>/dev/null || true)
            report_job "$name" "${status:-1}"
            if [ "${status:-1}" != 0 ]; then failed+=("$name"); fi
            ended=1
        done
        [ "$ended" = 1 ] || sleep 0.1
    done
    stop_ticker
    [ "${#failed[@]}" -eq 0 ] && return 0
    local titles=''
    for name in "${failed[@]}"; do
        titles="${titles:+$titles, }${JOB_TITLE[$name]}"
        printf '\n%s❌  %s : the end of its log (%s)%s\n' "$C_RED" "${JOB_TITLE[$name]}" "$RUN_DIR/$name.log" "$C_OFF" >&2
        tail -n 25 "$RUN_DIR/$name.log" | sed 's/^/    /' >&2
    done
    fail "The installation stopped : $titles. Run the installer again once the cause is gone : it goes on from there."
}

# ---------------------------------------------------------------------------------------------------- checks of values

is_ipv4() {
    if [[ "$1" =~ ^([0-9]{1,3})\.([0-9]{1,3})\.([0-9]{1,3})\.([0-9]{1,3})$ ]]; then
        local part
        for part in "${BASH_REMATCH[@]:1}"; do [ "$((10#$part))" -le 255 ] || { echo "not a valid IPv4 address"; return 1; }; done
        return 0
    fi
    echo "not a valid IPv4 address"
    return 1
}
is_name() { [[ "$1" =~ ^[A-Za-z0-9_.-]{2,64}$ ]] || { echo "2 to 64 letters, digits, '.', '_' or '-'"; return 1; }; }
# is_secret VALUE LENGTH : only a-z, A-Z, 0-9 and _ ; LENGTH 20 : at least 20 characters, =32 : exactly 32.
is_secret() {
    [[ "$1" =~ ^[A-Za-z0-9_]+$ ]] || { echo "only a-z, A-Z, 0-9 and _ (other characters break the files the installer writes)"; return 1; }
    case "$2" in
        =*) [ "${#1}" -eq "${2#=}" ] || { echo "exactly ${2#=} characters"; return 1; } ;;
        *) [ "${#1}" -ge "$2" ] || { echo "at least $2 characters"; return 1; } ;;
    esac
}
is_port() { [[ "$1" =~ ^[0-9]+$ ]] && [ "$1" -ge 2000 ] && [ "$1" -le 60000 ] || { echo "a port between 2000 and 60000"; return 1; }; }
is_domain() {
    local domain=$1 addresses
    if is_ipv4 "$domain" >/dev/null; then echo "a domain name, not an IP address"; return 1; fi
    case "$domain" in *://* | */*) echo "the domain alone, without http(s):// or a path (ex : api.example.com)"; return 1 ;; esac
    [[ "$domain" =~ ^[A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?(\.[A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?)+$ ]] || { echo "not a domain name (ex : api.example.com)"; return 1; }
    [ "$SKIP_DNS" = yes ] && return 0
    addresses=$(getent ahostsv4 "$domain" 2>/dev/null | awk '{ print $1 }' | sort -u || true)
    if ! grep -qxF "$SERVER_IP" <<<"$addresses"; then
        echo "it does not point to $SERVER_IP (Let's Encrypt checks it) : point its A record here, or give AM_SKIP_DNS_CHECK=yes"
        return 1
    fi
}
port_is_free() { [ -z "$(ss -ltnH "( sport = :$1 )" 2>/dev/null)" ]; }
# port_owner PORT : the programs that listen on PORT.
port_owner() {
    local said
    said=$(ss -ltnpH "( sport = :$1 )" 2>/dev/null || true)
    said=$(grep -oE 'users:\(\("[^"]+' <<<"$said" | sed 's/.*"//' | sort -u | tr '\n' ' ' || true)
    printf '%s' "${said% }"
}
random_text() { LC_ALL=C tr -dc 'a-zA-Z0-9_' </dev/urandom 2>/dev/null | head -c "$1" || true; }

# yes_no_of OUT NAME DEFAULT : OUT is yes or no, as the variable NAME says (yes, y, true, 1, on / no, n, false, 0, off).
yes_no_of() {
    local value=${!2:-$3}
    case "${value,,}" in
        yes | y | true | 1 | on) printf -v "$1" yes ;;
        no | n | false | 0 | off) printf -v "$1" no ;;
        *) fail "$2 is yes or no, not '$value'" ;;
    esac
}

# ---------------------------------------------------------------------------------------------------- the server

ARCH=''
UBUNTU=''
CODENAME=''
SYSTEMD_VERSION=0
IN_CONTAINER=0

in_container() {
    local virt
    virt=$(systemd-detect-virt --container 2>/dev/null || true)
    [ -n "$virt" ] && [ "$virt" != none ]
}
# meminfo_mb KEY : a line of /proc/meminfo, in MB (rounded : a swap file of 4000 MB shows 4095996 kB, its first page).
meminfo_mb() { awk -v key="$1:" '$1 == key { printf "%d", $2 / 1024 + 0.5; found = 1 } END { if (!found) printf "0" }' "$PROC/meminfo" 2>/dev/null || printf 0; }

check_server() {
    [ "$(id -u)" = 0 ] || fail "Please run the installer as root : curl -fsSL https://apimaker.dev/v4/install.sh | sudo bash"
    if [ "${BASH_VERSINFO[0]}" -lt 4 ] || { [ "${BASH_VERSINFO[0]}" -eq 4 ] && [ "${BASH_VERSINFO[1]}" -lt 4 ]; }; then
        fail "bash $BASH_VERSION : the installer needs bash 4.4 or newer (Ubuntu 22.04 or newer)."
    fi
    [ -r "$OS_RELEASE" ] || fail "This is no Ubuntu server (no $OS_RELEASE)."
    local os_id os_name
    # In a shell of its own : os-release sets VERSION, NAME… which are no business of the installer.
    # shellcheck disable=SC1090
    os_id=$(. "$OS_RELEASE" && echo "${ID:-}")
    # shellcheck disable=SC1090
    os_name=$(. "$OS_RELEASE" && echo "${PRETTY_NAME:-unknown}")
    # shellcheck disable=SC1090
    UBUNTU=$(. "$OS_RELEASE" && echo "${VERSION_ID:-}")
    # shellcheck disable=SC1090
    CODENAME=$(. "$OS_RELEASE" && echo "${UBUNTU_CODENAME:-${VERSION_CODENAME:-}}")
    [ "$os_id" = ubuntu ] || fail "The operating system is $os_name : API Maker installs on Ubuntu 22.04, 24.04 or 26.04."
    case "${UBUNTU%%.*}" in
        22 | 24 | 26) ;;
        *) warn "Ubuntu $UBUNTU is not verified (22.04, 24.04 and 26.04 are) : the installation goes on." ;;
    esac
    case "$(uname -m)" in
        x86_64 | amd64) ARCH=x64 ;;
        aarch64 | arm64) ARCH=arm64 ;;
        *) fail "The processor is $(uname -m) : API Maker runs on x86-64 and ARM64." ;;
    esac
    local glibc
    glibc=$(ldd --version 2>/dev/null | head -n1 | grep -oE '[0-9]+\.[0-9]+$' || true)
    if [ -n "$glibc" ] && [ "$(printf '%s\n2.35\n' "$glibc" | sort -V | head -n1)" != 2.35 ]; then
        fail "glibc $glibc : API Maker needs glibc 2.35 or newer (Ubuntu 22.04 or newer)."
    fi
    [ -d "$SYSTEMD_RUN" ] || fail "systemd is not running on this server : it is what runs API Maker."
    SYSTEMD_VERSION=$(systemctl --version 2>/dev/null | head -n1 | grep -oE '[0-9]+' | head -n1 || echo 0)
    if in_container; then IN_CONTAINER=1; fi
    local disk memory cores
    disk=$(df -Pk / | awk 'NR == 2 { printf "%d", $2 / 1024 / 1024 }')
    memory=$(meminfo_mb MemTotal)
    cores=$(nproc 2>/dev/null || echo 1)
    ok "Ubuntu $UBUNTU ($CODENAME), $(uname -m), $cores cores, $memory MB of memory, $disk GB of disk, systemd $SYSTEMD_VERSION$([ "$IN_CONTAINER" = 1 ] && printf ', a container')"
    # (a disk sold as 20 GB has 18 to 19 GB for its file system)
    if [ "${disk:-0}" -lt 18 ]; then warn "The disk has $disk GB : 20 GB or more is recommended (the images of the sandboxes, the data)."; fi
}

# The folder of this run, and the lock : one run of the installer at a time.
open_run() {
    mkdir -p "$LOGS/install"
    chmod 700 "$LOGS/install"
    exec 9>"$LOGS/install/.lock"
    flock -n 9 || fail "Another run of the installer works on this server now : wait until it ends ($LOGS/install)."
    RUN_DIR="$LOGS/install/$(date '+%Y-%m-%d_%H-%M-%S')"
    [ -e "$RUN_DIR" ] && RUN_DIR="${RUN_DIR}_$$"
    mkdir -p "$RUN_DIR"
    chmod 700 "$RUN_DIR"
    INSTALL_LOG="$RUN_DIR/install.log"
    : >"$INSTALL_LOG"
    # The folders of the oldest runs go.
    local old
    while IFS= read -r old; do [ -n "$old" ] && rm -rf "$old"; done < <(ls -1d "$LOGS/install"/20*/ 2>/dev/null | sort | head -n -"$KEEP_RUNS")
    return 0
}

# ---------------------------------------------------------------------------------------------------- a fresh server

EARLIER_RUN=no     # yes : an earlier run of this installer did not end : this one does the installation again
IMAGE=''           # aws, gcp, azure : this run makes an image of a server (AM_IMAGE), or is the first start of a server made from one
FIRST_BOOT=no      # yes : the first start of a server made from an image (its service runs the installer, AM_FIRST_BOOT)
BUILT_ON=''        # an image : the EC2 instance, the VM of Compute Engine or of Azure, it was made on (no first start there)
INSTANCE=''        # the ID of this EC2 instance or VM of Compute Engine or Azure ('' : this server is none), once read (read_instance)
PASSWORD_METADATA='' # gcp : the key of the metadata of the VM which holds the first password of the default users
FIRST_PASSWORD=''  # the first start of an image : the first password of its default users
declare -A OLD_ENV=()

# state_of KEY : a line KEY=value of the state file.
state_of() { sed -n "s/^$1=//p" "$STATE_FILE" 2>/dev/null | head -n1 || true; }
# set_state installing|image|installed [VERSION] : what the installer did here.
set_state() {
    mkdir -p "$CONFIG"
    {
        echo "# Written by the API Maker installer : installing while it runs, installed once API Maker answered ; image : an"
        echo "# image of a server (AM_IMAGE), API Maker installs itself at the first start of each server made from it."
        echo "state=$1"
        [ -n "${2:-}" ] && echo "version=$2"
        [ -n "$IMAGE" ] && echo "image=$IMAGE"
        [ -n "$BUILT_ON" ] && echo "built_on=$BUILT_ON"
        echo "at=$(date -u '+%Y-%m-%dT%H:%M:%SZ')"
    } >"$STATE_FILE"
}

# The installer is for a fresh server : API Maker installed already (by it, or otherwise) is refused, so that nothing of
# it is written over. A run of this installer that did not end is done again. An image (state image) is refused too,
# but for its first start on a server made from it (AM_FIRST_BOOT=yes : its service) : a first start that did not end
# is done again, with the secrets it made.
check_fresh() {
    case "$(state_of state)" in
        installed)
            fail "API Maker $(state_of version) is installed on this server already ($(state_of at)). The installer is for a fresh server : upgrade API Maker from its admin panel (Deploy API Maker)."
            ;;
        installing)
            EARLIER_RUN=yes
            info "An earlier run of the installer did not end : this one does the installation again (the secrets made then stay)."
            load_old_env
            if [ -n "${AM_IMAGE:-}" ] && { [ -e "$ENV_FILE" ] || [ -n "$(ls -A "$DATA_DIR" 2>/dev/null)" ]; }; then
                fail "AM_IMAGE : an earlier run installed API Maker here, with secrets of this server ($ENV_FILE) : an image is made from a fresh server."
            fi
            return 0
            ;;
        image)
            refuse_image
            FIRST_BOOT=yes
            IMAGE=$(state_of image)
            IMAGE=${IMAGE:-aws}
            BUILT_ON=$(state_of built_on)
            PASSWORD_METADATA=${AM_PASSWORD_METADATA:-admin-password}
            # (a first start that did not end : the secrets it made stay, API Maker may have written data with them)
            load_old_env
            return 0
            ;;
    esac
    local found=() name
    [ -e "$ENV_FILE" ] && found+=("$ENV_FILE")
    [ -e "$SYSTEMD_DIR/$SERVICE.service" ] && found+=("the service $SERVICE")
    [ -e "$APP_ROOT" ] && found+=("$APP_ROOT")
    [ -e "$HOME_DIR/projects/sava_api_maker" ] && found+=("$HOME_DIR/projects/sava_api_maker (API Maker v3)")
    [ -n "$(ls -A "$DATA_DIR" 2>/dev/null)" ] && found+=("$DATA_DIR")
    for name in mongodb_api_maker redis_api_maker; do
        [ -n "$(ls -A "$DOCKER_DATA/$name" 2>/dev/null)" ] && found+=("$DOCKER_DATA/$name")
    done
    [ "${#found[@]}" -eq 0 ] && return 0
    fail "This server is not fresh : API Maker, or what it leaves, is here already ($(printf '%s, ' "${found[@]}" | sed 's/, $//')). The installer is for a fresh server : upgrade an installation from its admin panel (Deploy API Maker), or use a fresh server."
}

# An image is refused but for its first start (AM_FIRST_BOOT=yes : its service), before anything is written : not even
# a log goes into it.
refuse_image() {
    [ "$(state_of state)" = image ] && [ "${AM_FIRST_BOOT:-}" != yes ] || return 0
    local make='stop the instance, then create the image (an AMI)'
    if [ "$(state_of image)" = gcp ]; then make='stop the VM, then create the image of its boot disk, with the VM license of the listing'; fi
    if [ "$(state_of image)" = azure ]; then make='deallocate and generalize the virtual machine, then capture its image into an Azure Compute Gallery'; fi
    fail "This server is an image of API Maker $(state_of version) ($(state_of at)) : API Maker installs itself at the first start of each server made from it ($FIRST_BOOT_SERVICE.service). Make the image now : $make."
}

# The settings an earlier run wrote (dotenv : KEY=value, "value" or 'value', comments after #) : its secrets stay.
load_old_env() {
    [ -f "$ENV_FILE" ] || return 0
    local line key value
    while IFS= read -r line || [ -n "$line" ]; do
        line="${line#"${line%%[![:space:]]*}"}"
        [[ "$line" =~ ^([A-Za-z_][A-Za-z0-9_]*)=(.*)$ ]] || continue
        key="${BASH_REMATCH[1]}"
        value="${BASH_REMATCH[2]}"
        if [[ "$value" =~ ^\"([^\"]*)\" ]] || [[ "$value" =~ ^\'([^\']*)\' ]]; then
            value="${BASH_REMATCH[1]}"
        else
            value="${value%%[[:space:]]#*}"
            value="${value%"${value##*[![:space:]]}"}"
        fi
        OLD_ENV[$key]="$value"
    done <"$ENV_FILE"
}
old() { printf '%s' "${OLD_ENV[$1]:-}"; }

# ---------------------------------------------------------------------------------------------------- the settings

SERVER_IP=''
PROXY=builtin      # what answers on ports 80 and 443 : builtin (API Maker's built-in web server), caddy or none
SSL=no             # yes : HTTPS with domains ; ip : HTTPS on the address (builtin) ; no
API_DOMAIN=''
WS_DOMAIN=''
PANEL_DOMAIN=''
SKIP_DNS=no
API_PORT=$DEFAULT_API_PORT
PANEL_PORT=$DEFAULT_PANEL_PORT
REDIS_PORT=$DEFAULT_REDIS_PORT
REDIS_PASSWORD=''
PASS_COMMUNICATION=''
PASS_JWT=''
PASS_DB=''
SERVER_NAME=primary
VERSION_WANTED=latest
LICENSE_KEY=''
PACKAGE=''
NPM_REGISTRY=''
NPM_SCOPE=''
ORACLE=yes
FIREWALL=yes
# The settings of API Maker the person gives (resolve_given) : their values by name, and their names in order ; the one
# that names the store of API Maker's data, the one that names the store of its logs ; LOCAL_REDIS=no : they name the
# Redis of API Maker (its nodes, internal and external), the installer installs none.
declare -A GIVEN=()
GIVEN_NAMES=()
STORE_GIVEN=''
LOGS_GIVEN=''
LOCAL_REDIS=yes

resolve_settings() {
    local why
    resolve_image
    VERSION_WANTED=${AM_VERSION:-latest}
    VERSION_WANTED=${VERSION_WANTED#v}
    if [ "$VERSION_WANTED" != latest ] && ! [[ "$VERSION_WANTED" =~ ^[0-9]+\.[0-9]+\.[0-9]+([-+][0-9A-Za-z.+-]+)?$ ]]; then
        fail "AM_VERSION is latest or a version like 4.5.0, not '${AM_VERSION:-}'"
    fi
    LICENSE_KEY=$(printf '%s' "${AM_LICENSE_KEY:-}" | tr -d '[:space:]')
    PACKAGE=${AM_PACKAGE:-}
    if [ -n "$PACKAGE" ]; then
        case "$PACKAGE" in
            http://* | https://* | file://*) ;;
            *) [ -f "$PACKAGE" ] || fail "AM_PACKAGE : no file $PACKAGE"; PACKAGE=$(readlink -f "$PACKAGE") ;;
        esac
    fi
    NPM_REGISTRY=${AM_NPM_REGISTRY:-https://registry.npmjs.org}
    NPM_REGISTRY=${NPM_REGISTRY%/}
    NPM_SCOPE=${AM_NPM_SCOPE:-@sava-info-systems}
    yes_no_of ORACLE AM_ORACLE_CLIENT yes
    yes_no_of FIREWALL AM_FIREWALL yes
    yes_no_of SKIP_DNS AM_SKIP_DNS_CHECK no
    if [ -n "${AM_SWAP_MB:-}" ]; then
        if ! [[ "$AM_SWAP_MB" =~ ^[0-9]+$ ]] || { [ "$AM_SWAP_MB" -ne 0 ] && { [ "$AM_SWAP_MB" -lt 512 ] || [ "$AM_SWAP_MB" -gt 65536 ]; }; }; then
            fail "AM_SWAP_MB is 0 (the swap stays as it is) or 512 to 65536, not '$AM_SWAP_MB'"
        fi
    fi
    resolve_given
    resolve_address
    resolve_proxy
    resolve_domains
    resolve_ports
    # (an image holds no secret : each server made from it makes its own)
    if ! making_image; then resolve_secrets; fi
    SERVER_NAME=${AM_SERVER_NAME:-primary}
    why=$(is_name "$SERVER_NAME") || fail "AM_SERVER_NAME : $why"
    check_ports
}

# making_image : this run makes an image (AM_IMAGE), it is not the first start of a server made from one.
making_image() { [ -n "$IMAGE" ] && [ "$FIRST_BOOT" = no ]; }

# The file of the installer : an image keeps a copy of it, for the first start of each server made from it.
installer_file() { printf '%s' "${BASH_SOURCE[0]:-$0}"; }

# AM_IMAGE : an image of a server is made, which every server made from it is a copy of. Nothing of one server goes in
# it : no license key (AWS Marketplace : AWS License Manager ; Google Cloud Marketplace : the identity of the VM ;
# Microsoft Marketplace : the attested document of the virtual machine), no
# address, domain or certificate (each server has its own : HTTPS is set up on it, from the Web Server page of its admin
# panel), no secret (each server makes its own).
resolve_image() {
    [ "$FIRST_BOOT" = yes ] && return 0
    IMAGE=${AM_IMAGE:-}
    case "$IMAGE" in
        '' | aws | gcp | azure) ;;
        *) fail "AM_IMAGE is aws (an image for AWS Marketplace : an AMI), gcp (an image for Google Cloud Marketplace : a Compute Engine image) or azure (an image for Microsoft Marketplace : a generalized image of an Azure virtual machine), not '$IMAGE'" ;;
    esac
    [ -n "$IMAGE" ] || return 0
    if [ "$IMAGE" = gcp ]; then
        PASSWORD_METADATA=${AM_PASSWORD_METADATA:-admin-password}
        [[ "$PASSWORD_METADATA" =~ ^[A-Za-z0-9_-]{1,128}$ ]] ||
            fail "AM_PASSWORD_METADATA : '$PASSWORD_METADATA' is no key of the metadata of a VM (letters, digits, - and _)"
    elif [ -n "${AM_PASSWORD_METADATA:-}" ]; then
        fail "AM_PASSWORD_METADATA is for an image of Google Cloud Marketplace (AM_IMAGE=gcp) : on AWS, the first password is the ID of each EC2 instance, on Azure the ID of each virtual machine."
    fi
    local name of_one_server=()
    for name in AM_LICENSE_KEY AM_IP AM_API_DOMAIN AM_WS_DOMAIN AM_PANEL_DOMAIN AM_PASS_COMMUNICATION AM_PASS_JWT AM_PASS_DB_ENCRYPT_DECRYPT; do
        if [ -n "${!name:-}" ]; then of_one_server+=("$name"); fi
    done
    if [ "${#of_one_server[@]}" -gt 0 ]; then
        fail "AM_IMAGE : an image holds nothing of one server, leave out $(printf '%s, ' "${of_one_server[@]}" | sed 's/, $//') : each server made from it makes its own secrets at its first start, its license is $(image_market), and HTTPS with its domains is set up on it (the Web Server page of its admin panel)."
    fi
    if [ ! -f "$(installer_file)" ]; then
        fail "AM_IMAGE : run the installer from a file (it copies itself into the image, for the first start of each server) : curl -fsSLo install.sh https://apimaker.dev/v4/install.sh && sudo AM_IMAGE=$IMAGE bash install.sh"
    fi
    return 0
}

# The public address of the server : AM_IP, else what the internet sees. An image has none : the browsers reach each
# server made from it at the address they use (__ip_address__ in its settings) ; the first start of such a server
# knows its own from the metadata of its EC2 instance or VM (no service of the internet is asked), for what it says.
resolve_address() {
    local found why
    if [ -n "$IMAGE" ]; then
        SERVER_IP=''
        if [ "$FIRST_BOOT" = yes ]; then SERVER_IP=$(instance_address); fi
        return 0
    fi
    if [ -n "${AM_IP:-}" ]; then
        why=$(is_ipv4 "$AM_IP") || fail "AM_IP : '$AM_IP' is $why"
        SERVER_IP=$AM_IP
        return 0
    fi
    found=$(public_ip)
    is_ipv4 "$found" >/dev/null || fail "The public IP address of this server could not be found : give it as AM_IP=<address>."
    SERVER_IP=$found
}
public_ip() {
    local found
    found=$(curl -fsS --max-time 5 https://ipinfo.io/ip 2>/dev/null || true)
    is_ipv4 "$found" >/dev/null || found=$(curl -fsS --max-time 5 https://api.ipify.org 2>/dev/null || true)
    is_ipv4 "$found" >/dev/null || found=$(hostname -I 2>/dev/null | awk '{ print $1 }')
    printf '%s' "$found"
}

resolve_proxy() {
    # API Maker's built-in web server by default : HTTPS in API Maker itself, nothing between it and its clients (no
    # second program to run, and no port of the server taken for every client a proxy would pass on).
    PROXY=${AM_PROXY:-builtin}
    case "$PROXY" in
        builtin | caddy | none) ;;
        *) fail "AM_PROXY is builtin, caddy or none, not '$PROXY'" ;;
    esac
    local ssl=${AM_SSL:-}
    if [ -z "$ssl" ]; then
        if [ -n "${AM_API_DOMAIN:-}" ]; then ssl=yes; else ssl=no; fi
    fi
    case "${ssl,,}" in
        yes | y | true | 1) SSL=yes ;;
        no | n | false | 0) SSL=no ;;
        ip) SSL=ip ;;
        *) fail "AM_SSL is yes, no or ip, not '$ssl'" ;;
    esac
    if [ "$SSL" = ip ] && [ "$PROXY" != builtin ]; then fail "AM_SSL=ip (HTTPS on the address of the server) needs AM_PROXY=builtin"; fi
    if [ "$SSL" != no ] && [ "$PROXY" = none ]; then
        fail "HTTPS needs a web server in front of API Maker : AM_PROXY=builtin (the default) or AM_PROXY=caddy (with AM_PROXY=none, API Maker answers in HTTP on its own ports)."
    fi
    if [ "$SSL" != yes ] && [ -n "${AM_API_DOMAIN:-}${AM_WS_DOMAIN:-}${AM_PANEL_DOMAIN:-}" ]; then
        fail "Domains are for HTTPS with Let's Encrypt : leave AM_SSL out (or AM_SSL=yes) to use them."
    fi
    if [ -n "$IMAGE" ] && [ "$SSL" != no ]; then
        fail "AM_IMAGE : an image answers in HTTP on the address of each server made from it (AM_SSL=$SSL is of one server) : HTTPS is set up on each server, from the Web Server page of its admin panel."
    fi
    return 0
}

resolve_domains() {
    [ "$SSL" = yes ] || return 0
    API_DOMAIN=${AM_API_DOMAIN:-}
    [ -n "$API_DOMAIN" ] || fail "HTTPS with Let's Encrypt needs the domain of the APIs : AM_API_DOMAIN=api.example.com (pointing to $SERVER_IP)"
    WS_DOMAIN=${AM_WS_DOMAIN:-$API_DOMAIN}
    PANEL_DOMAIN=${AM_PANEL_DOMAIN:-}
    if [ -z "$PANEL_DOMAIN" ]; then
        [ "$PROXY" = builtin ] || fail "Caddy needs a domain of its own for the admin panel : AM_PANEL_DOMAIN=admin.example.com (or leave AM_PROXY out : the built-in web server serves everything on one domain)"
        PANEL_DOMAIN=$API_DOMAIN
    fi
    local domain why
    for domain in $(printf '%s\n' "$API_DOMAIN" "$WS_DOMAIN" "$PANEL_DOMAIN" | sort -u); do
        why=$(is_domain "$domain") || fail "The domain $domain : $why"
    done
    if [ "$PROXY" = caddy ] && { [ "$PANEL_DOMAIN" = "$API_DOMAIN" ] || [ "$PANEL_DOMAIN" = "$WS_DOMAIN" ]; }; then
        fail "With Caddy the admin panel needs a domain of its own (AM_PANEL_DOMAIN), not $PANEL_DOMAIN of the APIs or the web sockets ; the built-in web server (AM_PROXY=builtin, the default) serves everything on one domain."
    fi
    # The built-in web server : a domain each, the web sockets on the domain of the APIs, or one domain for the three.
    if [ "$PROXY" = builtin ] && [ "$PANEL_DOMAIN" = "$API_DOMAIN" ] && [ "$WS_DOMAIN" != "$API_DOMAIN" ]; then
        fail "The admin panel and the APIs share $API_DOMAIN : give the web sockets that domain too (one domain for everything), or the admin panel a domain of its own."
    fi
    if [ "$PROXY" = builtin ] && [ "$PANEL_DOMAIN" = "$WS_DOMAIN" ] && [ "$WS_DOMAIN" != "$API_DOMAIN" ]; then
        fail "The admin panel and the web sockets share $WS_DOMAIN : give the APIs that domain too (one domain for everything), or the admin panel a domain of its own."
    fi
    return 0
}

resolve_ports() {
    local why port ports
    API_PORT=${AM_API_PORT:-$DEFAULT_API_PORT}
    PANEL_PORT=${AM_PANEL_PORT:-$DEFAULT_PANEL_PORT}
    REDIS_PORT=${AM_REDIS_PORT:-$DEFAULT_REDIS_PORT}
    why=$(is_port "$API_PORT") || fail "AM_API_PORT : $why, not '$API_PORT'"
    why=$(is_port "$PANEL_PORT") || fail "AM_PANEL_PORT : $why, not '$PANEL_PORT'"
    why=$(is_port "$REDIS_PORT") || fail "AM_REDIS_PORT : $why, not '$REDIS_PORT'"
    # (the Redis of API Maker given : no port of this server is Redis's)
    ports=("$API_PORT" "$PANEL_PORT")
    if [ "$LOCAL_REDIS" = yes ]; then ports+=("$REDIS_PORT"); fi
    if [ "$LOCAL_REDIS" = no ] && [ "$API_PORT" = "$PANEL_PORT" ]; then
        fail "API Maker (AM_API_PORT $API_PORT) and its admin panel (AM_PANEL_PORT $PANEL_PORT) need a port each."
    fi
    if [ "$LOCAL_REDIS" = yes ] && { [ "$API_PORT" = "$PANEL_PORT" ] || [ "$API_PORT" = "$REDIS_PORT" ] || [ "$PANEL_PORT" = "$REDIS_PORT" ]; }; then
        fail "API Maker (AM_API_PORT $API_PORT), its admin panel (AM_PANEL_PORT $PANEL_PORT) and Redis (AM_REDIS_PORT $REDIS_PORT) need a port each."
    fi
    if [ "$PROXY" != none ]; then
        for port in "${ports[@]}"; do
            case "$port" in
                "$PROXY_API_PORT" | "$PROXY_WS_PORT") fail "Port $port is the one the web server in front of API Maker answers on without HTTPS : give the other one another port." ;;
            esac
        done
    fi
    return 0
}

# secret OUT VARIABLE KEY LENGTH NEW : the secret the variable gives (checked), else the one an earlier run of the
# installer made (the data of its start was encrypted with it), else a new random one of NEW characters.
# LENGTH : 20 (at least 20 characters) or =32 (exactly 32).
secret() {
    local out=$1 variable=$2 key=$3 length=$4 new=$5 given=${!2:-} kept why
    kept=$(old "$key")
    if [ -n "$given" ]; then
        why=$(is_secret "$given" "$length") || fail "$variable : $why"
        printf -v "$out" '%s' "$given"
    elif [ -n "$kept" ]; then
        printf -v "$out" '%s' "$kept"
    else
        printf -v "$out" '%s' "$(random_text "$new")"
    fi
}

resolve_secrets() {
    secret PASS_COMMUNICATION AM_PASS_COMMUNICATION am__passCommunication 20 20
    # A new passJWT has 32 characters : the key its tokens are signed with (HMAC with SHA-256).
    secret PASS_JWT AM_PASS_JWT am__passJWT 20 32
    secret PASS_DB AM_PASS_DB_ENCRYPT_DECRYPT am__passDBEncryptDecrypt =32 32
    local kept
    kept=$(old am__passDBEncryptDecrypt)
    if [ -n "$kept" ] && [ "$PASS_DB" != "$kept" ] && [ -n "$(ls -A "$DATA_DIR" 2>/dev/null)" ]; then
        fail "AM_PASS_DB_ENCRYPT_DECRYPT is not the passDBEncryptDecrypt the earlier run wrote ($ENV_FILE), and API Maker started with that one ($DATA_DIR) : give that one, or move $DATA_DIR away."
    fi
    # The password of Redis : the one an earlier run gave it, else a new one. Its own lines of Redis only (a Redis given
    # to that run, of another server, wrote its own lines there).
    local line own='host:"127\.0\.0\.1", pass: "([A-Za-z0-9_]+)"'
    REDIS_PASSWORD=''
    for line in "$(old am__redisInternal)" "$(old am__redisExternal)"; do
        if [[ "$line" =~ $own ]]; then REDIS_PASSWORD=${BASH_REMATCH[1]}; break; fi
    done
    REDIS_PASSWORD=${REDIS_PASSWORD:-$(random_text 20)}
}

# The ports this installation takes are free (a run done again finds its own Redis, API Maker and Caddy on them).
check_ports() {
    local wanted=() line port what owner seen=' '
    wanted+=("$API_PORT API Maker (AM_API_PORT)" "$PANEL_PORT the admin panel (AM_PANEL_PORT)")
    if [ "$LOCAL_REDIS" = yes ]; then wanted+=("$REDIS_PORT Redis (AM_REDIS_PORT)"); fi
    if [ "$PROXY" != none ]; then wanted+=("80 the web server in front of API Maker" "443 the web server in front of API Maker"); fi
    if [ "$PROXY" != none ] && [ "$SSL" = no ]; then wanted+=("$PROXY_API_PORT the APIs behind it" "$PROXY_WS_PORT the web sockets behind it"); fi
    for line in "${wanted[@]}"; do
        port=${line%% *}
        what=${line#* }
        case "$seen" in *" $port "*) continue ;; esac
        seen="$seen$port "
        port_is_free "$port" && continue
        owner=$(port_owner "$port")
        if [ "$EARLIER_RUN" = yes ] || [ "$FIRST_BOOT" = yes ]; then
            case "$owner" in *api_maker_be* | *caddy* | *redis-server*) continue ;; esac
        fi
        if [ "$port" = 80 ] || [ "$port" = 443 ]; then
            fail "Port $port is taken by ${owner:-another program} : another web server answers here. AM_PROXY=none leaves ports 80 and 443 to it (API Maker then answers on its own ports)."
        fi
        fail "Port $port, for $what, is taken by ${owner:-another program} : give another one, or stop that program."
    done
    return 0
}

# ---------------------------------------------------------------------------------------------------- the settings of API Maker given

# The settings of API Maker the person gives, from the environment (resolve_settings), into GIVEN and GIVEN_NAMES : each
# variable named as API Maker reads them, am__<setting> and API_MAKER_NAMES, whatever the setting is (one of a later
# version of API Maker too). Refused : a setting the installer writes itself (INSTALLER_SETTINGS), AM__… (API Maker reads
# a small am), a value of more than one line or one its .env can not hold as it is, and any of them in an image. An
# empty value is no setting (API Maker reads it so). Then what they name : the store of API Maker's data, the store of
# its logs, its Redis.
resolve_given() {
    GIVEN=() GIVEN_NAMES=() STORE_GIVEN='' LOGS_GIVEN='' LOCAL_REDIS=yes
    local name value owned what names
    # shellcheck disable=SC2086 # (names : letters, digits and _)
    names=$(printf '%s\n' "${!am__@}" "${!AM__@}" $API_MAKER_NAMES | LC_ALL=C sort -u)
    for name in $names; do
        value=${!name:-}
        [ -n "$value" ] || continue
        case "$name" in
            AM__*) fail "$name : API Maker reads its settings with a small am, am__<setting> : am__dataStore, am__redisInternal…" ;;
        esac
        for owned in $INSTALLER_SETTINGS; do
            if [ "$name" = "$owned" ] || [[ "$name" == "$owned"__* ]] || [[ "$owned" == "$name"__* ]]; then
                what=it
                [ "$name" = "$owned" ] || what=$owned
                fail "$name : the installer writes $what itself ($(installer_setting "$owned"))."
            fi
        done
        case "$value" in
            *$'\n'* | *$'\r'*) fail "$name : its value has more than one line : API Maker's .env holds one line a setting." ;;
        esac
        env_quoted "$value" >/dev/null || fail "$name : its value has ', \` and \" or \\ : API Maker's .env can not hold it as it is."
        GIVEN[$name]=$value
        GIVEN_NAMES+=("$name")
    done
    if making_image && [ "${#GIVEN_NAMES[@]}" -gt 0 ]; then
        fail "AM_IMAGE : an image holds nothing of one server, leave out $(given_list) : the settings of API Maker are set on each server made from it ($ENV_FILE, or the page Deployment Settings of its admin panel)."
    fi
    for name in am__dataStore am__mongo_db_connection; do
        if given "$name"; then STORE_GIVEN=$name; break; fi
    done
    for name in am__logs__dataStore am__logs__mongo_db_connection_logs am__logs; do
        if given "$name"; then LOGS_GIVEN=$name; break; fi
    done
    # The nodes of both given whole : the Redis of the installer would be of no use.
    if { given am__redisInternal || given am__redisInternal__nodes; } && { given am__redisExternal || given am__redisExternal__nodes; }; then
        LOCAL_REDIS=no
    fi
    return 0
}

# given NAME : the person gives the setting NAME of API Maker.
given() { [ -n "${GIVEN[$1]:-}" ]; }
# given_list : the names of the settings given.
given_list() { printf '%s, ' "${GIVEN_NAMES[@]}" | sed 's/, $//'; }

# installer_setting NAME : why the installer writes the setting NAME of API Maker itself, and what gives it.
installer_setting() {
    case "$1" in
        am__port) printf 'the port of the APIs : AM_API_PORT gives it' ;;
        am__adminPanel__port) printf 'the port of the admin panel : AM_PANEL_PORT gives it' ;;
        am__serverName) printf 'the name of this server : AM_SERVER_NAME gives it' ;;
        am__passCommunication) printf 'a secret : AM_PASS_COMMUNICATION gives it' ;;
        am__passJWT) printf 'a secret : AM_PASS_JWT gives it' ;;
        am__passDBEncryptDecrypt) printf 'a secret : AM_PASS_DB_ENCRYPT_DECRYPT gives it' ;;
        am__adminPanel__folder) printf 'the admin panel of the version that runs, %s, which Deploy API Maker moves' "$CURRENT/admin-panel" ;;
        am__logFilePath | logFilePath) printf 'the log systemd writes and the dashboard shows, %s' "$LOG_FILE" ;;
        am__edge__folder) printf 'the settings of the built-in web server, %s' "$EDGE_DIR" ;;
    esac
}

# env_quoted VALUE : VALUE as API Maker's .env holds it, read back as it is (as dotenv reads it) : between single quotes,
# else backquotes (nothing in them changes ; a \ last would hide the quote that ends it), else double quotes (\n in them
# is a new line : a value without \ only), else as it is (it ends at a #, its spaces around it go, a quote first would
# open a quoted value). Fails when none holds it.
env_quoted() {
    local value=$1 tick=$'\x60'
    if [[ "$value" != *"'"* && "$value" != *\\ ]]; then
        printf "'%s'" "$value"
    elif [[ "$value" != *"$tick"* && "$value" != *\\ ]]; then
        printf '%s%s%s' "$tick" "$value" "$tick"
    elif [[ "$value" != *'"'* && "$value" != *\\* ]]; then
        printf '"%s"' "$value"
    elif [[ "$value" != *'#'* && "$value" != [[:space:]]* && "$value" != *[[:space:]] && "${value:0:1}" != [\'\"$tick] ]]; then
        printf '%s' "$value"
    else
        return 1
    fi
}

# given_in_place_of NAME : the settings given that take the place of the line NAME of the installer's .env, one a line :
# NAME itself, another name of the same setting (am__mongo_db_connection for am__dataStore : API Maker reads am__dataStore
# first), or an object NAME is in (am__logs for am__logs__dataStore : API Maker would set the line of the installer
# over it).
given_in_place_of() {
    local name=$1 same='' setting
    case "$name" in
        BE_HOST_PORT) same=am__BE_HOST_PORT ;;
        am__dataStore) same=am__mongo_db_connection ;;
        am__logs__dataStore) same=am__logs__mongo_db_connection_logs ;;
    esac
    for setting in "${GIVEN_NAMES[@]}"; do
        if [ "$setting" = "$name" ] || [ "$setting" = "$same" ] || [[ "$name" == "$setting"__* ]]; then printf '%s\n' "$setting"; fi
    done
    return 0
}

# with_given LINES : the lines of the installer's .env with the settings given : each one in the place of the line it
# takes (given_in_place_of), the others after them all. A setting given in part (am__redisInternal__nodes) goes after
# the line of its object : API Maker sets an object first, then its parts.
with_given() {
    local line name setting taken first=yes
    local -A placed=()
    while IFS= read -r line; do
        taken=''
        if [[ "$line" =~ ^([A-Za-z_][A-Za-z0-9_]*)= ]]; then taken=$(given_in_place_of "${BASH_REMATCH[1]}"); fi
        if [ -z "$taken" ]; then
            printf '%s\n' "$line"
            continue
        fi
        for setting in $taken; do
            [ -z "${placed[$setting]:-}" ] || continue
            placed[$setting]=1
            printf '%s=%s # given to the installer\n' "$setting" "$(env_quoted "${GIVEN[$setting]}")"
        done
    done <<<"$1"
    for name in "${GIVEN_NAMES[@]}"; do
        [ -z "${placed[$name]:-}" ] || continue
        if [ "$first" = yes ]; then printf '\n%s\n' "# More settings of API Maker, as they were given to the installer."; first=no; fi
        printf '%s=%s\n' "$name" "$(env_quoted "${GIVEN[$name]}")"
    done
    return 0
}

# store_words URL : a store of API Maker for a person : SQLite and its file ; MongoDB (never its URL : its user and
# password are in it) ; given (encrypted : the page Encrypt Strings of the admin panel).
store_words() {
    case "$1" in
        sqlite:*) printf 'SQLite : %s' "${1#sqlite:}" ;;
        mongodb://* | mongodb+srv://*) printf 'MongoDB' ;;
        *) printf 'given' ;;
    esac
}

# redis_words VALUE : the nodes a setting of Redis names, host:port, never their password ; given when it names none so
# (encrypted : the page Encrypt Strings of the admin panel).
redis_words() {
    local rest=$1 node host port found=''
    local re_node='\{([^{}]*)\}' re_host='host"?[[:space:]]*:[[:space:]]*"([^"]*)"' re_port='port"?[[:space:]]*:[[:space:]]*"?([0-9]+)'
    while [[ "$rest" =~ $re_node ]]; do
        node=${BASH_REMATCH[1]}
        rest=${rest#*"${BASH_REMATCH[0]}"}
        host='' port=''
        if [[ "$node" =~ $re_host ]]; then host=${BASH_REMATCH[1]}; fi
        if [[ "$node" =~ $re_port ]]; then port=${BASH_REMATCH[1]}; fi
        if [ -n "$host" ]; then found="${found:+$found, }$host${port:+:$port}"; fi
    done
    printf '%s' "${found:-given}"
}

# data_words : where API Maker keeps its data, for a person ; logs_words : the logs of the APIs.
data_words() {
    if [ -n "$STORE_GIVEN" ]; then printf '%s (%s)' "$(store_words "${GIVEN[$STORE_GIVEN]}")" "$STORE_GIVEN"; else printf 'SQLite inside API Maker : %s' "$DATA_DIR"; fi
}
logs_words() {
    if [ -n "$LOGS_GIVEN" ]; then printf '%s (%s)' "$(store_words "${GIVEN[$LOGS_GIVEN]}")" "$LOGS_GIVEN"; else printf 'SQLite : %s (am__logs__dataStore names another store)' "$DATA_DIR/api_maker_logs.db"; fi
}

# redis_said LOCAL : the Redis of API Maker, for a person : LOCAL (the one the installer installs), and the ones given.
redis_said() {
    local name said=''
    for name in am__redisInternal am__redisInternal__nodes am__redisExternal am__redisExternal__nodes; do
        if given "$name"; then said="${said:+$said ; }$(redis_words "${GIVEN[$name]}") ($name)"; fi
    done
    if [ "$LOCAL_REDIS" = no ]; then
        printf '%s : none installed on this server' "$said"
    elif [ -n "$said" ]; then
        printf '%s ; %s' "$1" "$said"
    else
        printf '%s' "$1"
    fi
}

# A store of API Maker's data given, other than a file of this server, is one other servers may share : every one of
# them reads its encrypted values with the same secrets, the ones of the first server.
shares_data() { [ -n "$STORE_GIVEN" ] && [[ "${GIVEN[$STORE_GIVEN]}" != sqlite:* ]]; }

# What the installation will be.
print_plan() {
    local address=${SERVER_IP:-the address of the server} license="the free 7-day trial (no key)"
    [ -n "$LICENSE_KEY" ] && license="the key given"
    [ "$IMAGE" = aws ] && license="AWS Marketplace : AWS License Manager, with the IAM role of the instance"
    [ "$IMAGE" = gcp ] && license="Google Cloud Marketplace : the identity of the VM, which Google signs, names the license of its image"
    [ "$IMAGE" = azure ] && license="Microsoft Marketplace : the attested document of the virtual machine, which Microsoft signs, names its plan"
    if making_image; then
        address="the address of each server made from it"
        section "What the image holds"
    elif [ "$FIRST_BOOT" = yes ]; then
        section "The first start of this server, made from an image of API Maker $(state_of version)"
    else
        section "What is installed"
    fi
    local proxy="none : API Maker answers on its own ports, in HTTP"
    case "$PROXY" in
        caddy) proxy="Caddy, HTTP on $address" ;;
        builtin) proxy="API Maker's built-in web server, HTTP on $address" ;;
    esac
    if [ "$SSL" = yes ]; then proxy="${proxy%%,*}, HTTPS : $(printf '%s\n' "$API_DOMAIN" "$WS_DOMAIN" "$PANEL_DOMAIN" | awk '!seen[$0]++' | paste -sd, - | sed 's/,/, /g')"; fi
    [ "$SSL" = ip ] && proxy="API Maker's built-in web server, HTTPS on $SERVER_IP"
    if making_image; then
        local first_password='the ID of its instance'
        [ "$IMAGE" = gcp ] && first_password="the password of its deployment, in its metadata $PASSWORD_METADATA"
        [ "$IMAGE" = azure ] && first_password="the ID of its virtual machine, vmId"
        printf '  %-24s %s\n' "Image" "for $(image_market) (AM_IMAGE=$IMAGE) : nothing of one server, API Maker does not start here" \
            "API Maker" "${PACKAGE:-$VERSION_WANTED}, port $API_PORT (APIs and web sockets), admin panel on port $PANEL_PORT" \
            "In front of it" "$proxy" \
            "Redis" "$REDIS_IMAGE, downloaded : each server starts it with a password of its own" \
            "Oracle Instant Client" "$ORACLE" "License" "$license" \
            "At the first start" "of each server : its secrets, the password of Redis, the first password of the default" \
            "" "users ($first_password, changed at the first sign in), its swap and kernel, then API Maker"
        return 0
    fi
    local version=${PACKAGE:-$VERSION_WANTED}
    [ "$FIRST_BOOT" = yes ] && version="$(state_of version) (in the image)"
    printf '  %-24s %s\n' "Server" "$address, named $SERVER_NAME" \
        "API Maker" "$version, port $API_PORT (APIs and web sockets), admin panel on port $PANEL_PORT" \
        "In front of it" "$proxy" \
        "API Maker's data" "$(data_words)"
    if [ -n "$STORE_GIVEN$LOGS_GIVEN" ]; then printf '  %-24s %s\n' "The logs of the APIs" "$(logs_words)"; fi
    printf '  %-24s %s\n' "Redis" "$(redis_said "$REDIS_IMAGE in Docker, on 127.0.0.1:$REDIS_PORT and on Docker's network (the sandboxes)")"
    if [ "${#GIVEN_NAMES[@]}" -gt 0 ]; then printf '  %-24s %s\n' "Settings given" "$(given_list) : into $ENV_FILE as they are"; fi
    if [ "$IN_CONTAINER" = 1 ]; then
        printf '  %-24s %s\n' "Swap and kernel" "a container : its host's"
    else
        printf '  %-24s %s\n' "Swap" "$(swap_words)"
    fi
    printf '  %-24s %s\n' "Oracle Instant Client" "$ORACLE" "License" "$license"
    if shares_data && { [ -z "${AM_PASS_COMMUNICATION:-}" ] || [ -z "${AM_PASS_JWT:-}" ] || [ -z "${AM_PASS_DB_ENCRYPT_DECRYPT:-}" ]; }; then
        note "The servers that share this data ($STORE_GIVEN) need the same secrets : the first one makes them, give the others its AM_PASS_COMMUNICATION, AM_PASS_JWT and AM_PASS_DB_ENCRYPT_DECRYPT (in its $ENV_FILE)."
    fi
    return 0
}

# ---------------------------------------------------------------------------------------------------- swap and kernel

# swap_wanted : the swap the server should have, in MB : AM_SWAP_MB, else 2 GB a core, 16 GB at most.
swap_wanted() {
    if [ -n "${AM_SWAP_MB:-}" ]; then printf '%s' "$AM_SWAP_MB"; return 0; fi
    local cores mb
    cores=$(nproc 2>/dev/null || echo 1)
    mb=$((cores * SWAP_PER_CORE_MB))
    [ "$mb" -le "$SWAP_MAX_MB" ] || mb=$SWAP_MAX_MB
    printf '%s' "$mb"
}
swap_words() {
    local wanted
    wanted=$(swap_wanted)
    if [ "$wanted" = 0 ]; then echo "left as it is (AM_SWAP_MB=0)"; else echo "$wanted MB at least (the server has $(meminfo_mb SwapTotal) MB)"; fi
}
# swap_file_mb : the size of the swap file of the installer while the kernel uses it, in MB (0 : it does not).
swap_file_mb() {
    awk -v file="$SWAP_FILE" 'NR > 1 && $1 == file { kb = $3 } END { printf "%d", kb / 1024 }' "$PROC/swaps" 2>/dev/null || printf 0
}
# swap_plan : the size the swap file gets and why : "<MB> make", or "0 off|enough|disk" when it stays as it is. Other
# swap (a partition, Ubuntu's /swap.img) counts ; the disk keeps SWAP_DISK_LEFT_MB free beside the file.
swap_plan() {
    local wanted total ours size free
    wanted=$(swap_wanted)
    if [ "$wanted" -eq 0 ]; then echo "0 off"; return 0; fi
    total=$(meminfo_mb SwapTotal)
    if [ "$total" -ge $((wanted - 256)) ]; then echo "0 enough"; return 0; fi
    ours=$(swap_file_mb)
    size=$((wanted - (total - ours)))
    # (the swap of the server nearly gives it already : a file of a few hundred MB more adds nothing)
    if [ "$size" -lt 512 ]; then echo "0 enough"; return 0; fi
    free=$(df -Pm "$(dirname "$SWAP_FILE")" 2>/dev/null | awk 'NR == 2 { print $4 }')
    free=${free:-0}
    # The file of before is made again : its room counts as free.
    if [ -f "$SWAP_FILE" ]; then free=$((free + $(stat -c %s "$SWAP_FILE") / 1048576)); fi
    if [ "$size" -gt $((free - SWAP_DISK_LEFT_MB)) ]; then size=$(((free - SWAP_DISK_LEFT_MB) / 256 * 256)); fi
    if [ "$size" -lt 512 ]; then echo "0 disk"; return 0; fi
    echo "$size make"
}
# swap_on_file MB HOW : the swap file made (fallocate, or dd : every block written) and used.
swap_on_file() {
    local mb=$1 how=$2
    swapoff "$SWAP_FILE" 2>/dev/null || true
    rm -f "$SWAP_FILE"
    : >"$SWAP_FILE" || return 1
    chmod 600 "$SWAP_FILE" || return 1
    # (btrfs : a swap file is not copied on write)
    chattr +C "$SWAP_FILE" 2>/dev/null || true
    if [ "$how" = fallocate ]; then
        fallocate -l "${mb}M" "$SWAP_FILE" || return 1
    else
        dd if=/dev/zero of="$SWAP_FILE" bs=1M count="$mb" status=none || return 1
    fi
    mkswap "$SWAP_FILE" >/dev/null || return 1
    swapon "$SWAP_FILE" || return 1
}
# make_swap MB : the swap file, used now and at every boot. A file system on which fallocate leaves holes (swapon
# refuses them) gets a file of zeros.
make_swap() {
    local mb=$1
    if ! swap_on_file "$mb" fallocate; then
        echo "swapon refused the file fallocate made : a file of zeros instead"
        if ! swap_on_file "$mb" dd; then
            swapoff "$SWAP_FILE" 2>/dev/null || true
            rm -f "$SWAP_FILE"
            return 1
        fi
    fi
    if ! awk -v file="$SWAP_FILE" '$1 == file { found = 1 } END { exit !found }' "$FSTAB" 2>/dev/null; then
        printf '%s none swap sw 0 0\n' "$SWAP_FILE" >>"$FSTAB"
    fi
}

# bigger NOW WANTED : the bigger of a value of the kernel (when it is a number) and the one wanted ; smaller : the other.
bigger() { if [[ "$1" =~ ^[0-9]+$ ]] && [ "$1" -gt "$2" ]; then printf '%s' "$1"; else printf '%s' "$2"; fi; }
smaller() { if [[ "$1" =~ ^[0-9]+$ ]] && [ "$1" -lt "$2" ]; then printf '%s' "$1"; else printf '%s' "$2"; fi; }

# own_ports : the ports this installation answers on, past 1023 : API Maker, its admin panel, Redis (unless the Redis of
# API Maker is given), and without HTTPS the ports of the web server in front of API Maker.
own_ports() {
    printf '%s\n' "$API_PORT" "$PANEL_PORT"
    if [ "$LOCAL_REDIS" = yes ]; then printf '%s\n' "$REDIS_PORT"; fi
    if [ "$PROXY" != none ] && [ "$SSL" = no ]; then printf '%s\n' "$PROXY_API_PORT" "$PROXY_WS_PORT"; fi
}
# reserved_ports NOW : the ports connections out never take : the ones the server keeps already (NOW, as the kernel
# says them : 8080,9000-9010), and the ones of this installation.
reserved_ports() {
    local list=${1//[[:space:]]/} port
    for port in $(own_ports); do
        case ",$list," in *",$port,"*) ;; *) list="${list:+$list,}$port" ;; esac
    done
    printf '%s' "$list"
}

# Room for many connections : a WebSocket client is one, and it stays (a server holds about 120 clients of web socket
# events for each MB of its memory).
# - Docker makes the kernel track every connection of the server. Its table holds 65,536 of them on 1 GB as Linux sets
#   it up, and a closed connection stays in it for two minutes : once it is full the kernel drops new connections
#   ("nf_conntrack: table full, dropping packet"), SSH included. It gets room for 256 connections per MB of memory
#   (131,072 at the least, 16,777,216 at the most : an entry is about 320 bytes, used only while its connection is
#   there), a closed connection leaves it after 30 seconds, and its index has a place for every four of them.
# - Every connection is an open file : fs.nr_open (what a process may have) gets room for twice the table.
# - API Maker asks for a queue of 16,384 connections waiting to be accepted : net.core.somaxconn gives it. The clients
#   of a server which restarted all come back in the same seconds : the queue of the packets the network card hands
#   the kernel (net.core.netdev_max_backlog, 1,000 as Linux sets it) gets as many.
# - A proxy in front of API Maker (Caddy) opens a connection to it for every client, each one from a port of its own :
#   the ports of the connections out are 32768 to 65535 (60999 as Linux sets them : 28,232 clients behind a proxy), and
#   the ports this installation answers on are kept out of them (net.ipv4.ip_local_reserved_ports) : a connection out
#   never takes the port of API Maker while it restarts. (The ports below 32768 stay free for the databases.)
# - A connection the server closed whose client is gone leaves after 15 seconds (net.ipv4.tcp_fin_timeout, 60) ; the
#   port of a connection out which closed is used again at once when it is safe (net.ipv4.tcp_tw_reuse 1 : Linux does
#   it for the connections inside the server only) ; a web socket quiet for a while sends at full speed again at once
#   (net.ipv4.tcp_slow_start_after_idle 0 : Linux starts it slowly again, as a new connection).
# - As API Maker Launchpad sets them : swappiness 10 (memory is swapped out late), overcommit for Redis (it forks to
#   save its data), max_map_count and inotify watches for busy servers.
# What the server has more of already is kept (less, for swappiness and the 15 seconds).
tune_kernel() {
    local memory_mb tracked queue backlog buckets nr_open file_max watches maps swappiness low high reserved fin
    memory_mb=$(meminfo_mb MemTotal)
    tracked=$((memory_mb * 256))
    [ "$tracked" -ge 131072 ] || tracked=131072
    [ "$tracked" -le 16777216 ] || tracked=16777216
    modprobe nf_conntrack >/dev/null 2>&1 || true
    tracked=$(bigger "$(try sysctl -n net.netfilter.nf_conntrack_max)" "$tracked")
    queue=$(bigger "$(try sysctl -n net.core.somaxconn)" 16384)
    backlog=$(bigger "$(try sysctl -n net.core.netdev_max_backlog)" 16384)
    buckets=$(bigger "$(try cat "$SYS/module/nf_conntrack/parameters/hashsize")" $((tracked / 4)))
    nr_open=$(bigger "$(try sysctl -n fs.nr_open)" $(($(bigger "$tracked" 1048576) * 2)))
    file_max=$(bigger "$(try sysctl -n fs.file-max)" 2097152)
    watches=$(bigger "$(try sysctl -n fs.inotify.max_user_watches)" 524288)
    maps=$(bigger "$(try sysctl -n vm.max_map_count)" 262144)
    swappiness=$(smaller "$(try sysctl -n vm.swappiness)" 10)
    read -r low high _ <<<"$(try sysctl -n net.ipv4.ip_local_port_range)"
    low=$(smaller "${low:-}" 32768)
    high=$(bigger "${high:-}" 65535)
    reserved=$(reserved_ports "$(try sysctl -n net.ipv4.ip_local_reserved_ports)")
    fin=$(smaller "$(try sysctl -n net.ipv4.tcp_fin_timeout)" 15)
    # The table is there at boot before /etc/sysctl.d is read (Docker would load it later), with its index.
    printf '%s\n' '# Written by the API Maker installer : the table of the tracked connections, loaded before /etc/sysctl.d is read.' \
        nf_conntrack >"$MODULES_FILE"
    printf '%s\n' '# Written by the API Maker installer : the index of the table of the tracked connections.' \
        "options nf_conntrack hashsize=$buckets" >"$MODPROBE_FILE"
    try sh -c "echo $buckets > '$SYS/module/nf_conntrack/parameters/hashsize'"
    cat >"$SYSCTL_FILE" <<EOF
# Written by the API Maker installer : room for many connections (a WebSocket client is one, and it stays), and the
# settings API Maker Launchpad gives its servers.
vm.swappiness = $swappiness
vm.overcommit_memory = 1
vm.max_map_count = $maps
net.core.somaxconn = $queue
net.ipv4.tcp_max_syn_backlog = $queue
net.core.netdev_max_backlog = $backlog
fs.file-max = $file_max
fs.nr_open = $nr_open
fs.inotify.max_user_watches = $watches
net.netfilter.nf_conntrack_max = $tracked
net.netfilter.nf_conntrack_tcp_timeout_time_wait = 30
# The ports of the connections out, without the ports API Maker, its admin panel and Redis answer on.
net.ipv4.ip_local_port_range = $low $high
net.ipv4.ip_local_reserved_ports = $reserved
net.ipv4.tcp_fin_timeout = $fin
net.ipv4.tcp_tw_reuse = 1
net.ipv4.tcp_slow_start_after_idle = 0
EOF
    if ! sysctl -q -p "$SYSCTL_FILE"; then
        warn "Some settings of the kernel were refused ($SYSCTL_FILE) : the log of the job 'system' says which."
    fi
    timedatectl set-ntp true >/dev/null 2>&1 || true
}

job_system() {
    if [ "$IN_CONTAINER" = 1 ]; then
        job_said "Swap and kernel : this server is a container, they belong to its host"
        return 0
    fi
    local plan size reason swap
    plan=$(swap_plan)
    size=${plan%% *}
    reason=${plan#* }
    case "$reason" in
        make)
            if make_swap "$size"; then
                swap="$(meminfo_mb SwapTotal) MB of swap ($SWAP_FILE : $size MB, at every boot too)"
            else
                swap="swap $(meminfo_mb SwapTotal) MB"
                warn "The swap file could not be made ($SWAP_FILE, $size MB) : the server goes on with $(meminfo_mb SwapTotal) MB of swap."
            fi
            ;;
        disk)
            swap="swap $(meminfo_mb SwapTotal) MB"
            warn "No swap was added : the disk keeps $SWAP_DISK_LEFT_MB MB free beside it and has less room (AM_SWAP_MB=0 says it is fine)."
            ;;
        off) swap="swap left as it is ($(meminfo_mb SwapTotal) MB)" ;;
        *) swap="swap $(meminfo_mb SwapTotal) MB" ;;
    esac
    tune_kernel
    job_said "Swap and kernel : $swap, room for $(try sysctl -n net.netfilter.nf_conntrack_max) tracked connections"
}

# The open files of API Maker : as many as the kernel tracks connections (1,048,576 at the least), and Caddy, which holds
# two for every client it passes on, twice as many ; never more than fs.nr_open.
OPEN_FILES=1048576
CADDY_OPEN_FILES=1048576
open_file_limits() {
    OPEN_FILES=1048576 CADDY_OPEN_FILES=1048576
    [ "$IN_CONTAINER" = 1 ] && return 0
    local nr_open
    OPEN_FILES=$(bigger "$(try sysctl -n net.netfilter.nf_conntrack_max)" 1048576)
    nr_open=$(try sysctl -n fs.nr_open)
    if [[ "$nr_open" =~ ^[0-9]+$ ]]; then
        OPEN_FILES=$(smaller "$nr_open" "$OPEN_FILES")
        CADDY_OPEN_FILES=$(smaller "$nr_open" $((OPEN_FILES * 2)))
    fi
    OPEN_FILES=$(bigger "$OPEN_FILES" 1048576)
    CADDY_OPEN_FILES=$(bigger "$CADDY_OPEN_FILES" 1048576)
}

# ---------------------------------------------------------------------------------------------------- packages and Docker

dpkg_has() { [ "$(dpkg-query -W -f='${Status}' "$1" 2>/dev/null)" = "install ok installed" ]; }

# apt_get ARGS… : apt-get without a question, waiting for the lock of dpkg while another apt works, without the hooks
# the installer's runs skip ($RUN_DIR/apt.conf : write_apt_conf).
apt_get() {
    local quiet=()
    if [ -n "$RUN_DIR" ] && [ -f "$RUN_DIR/apt.conf" ]; then quiet=(-c "$RUN_DIR/apt.conf"); fi
    apt-get "${quiet[@]}" -q -y -o DPkg::Lock::Timeout=600 -o Acquire::Retries=3 -o Acquire::Languages=none \
        -o Dpkg::Options::=--force-confdef -o Dpkg::Options::=--force-confold -o Dpkg::Options::=--force-unsafe-io "$@"
}

# The hooks of apt that tell other programs what changed (the message of the day and its count of updates, PackageKit,
# needrestart, command-not-found, AppStream) take a second or two after each run of apt : the installer's runs skip
# them (apt-get -c), and they catch up at the next run of apt of the server.
write_apt_conf() {
    cat >"$RUN_DIR/apt.conf" <<'EOF'
// Written by the API Maker installer for its own runs of apt-get (apt-get -c this file) : no hook after them.
#clear DPkg::Post-Invoke;
#clear APT::Update::Post-Invoke-Success;
APT::Update::Post-Invoke-Success { "touch /var/lib/apt/periodic/update-success-stamp 2>/dev/null || true"; };
EOF
}

# apt_update : the lists of the server read again (every repository : Ubuntu's, Docker's once it is there), without the
# lists the installer needs none of (APT_SKIPPED_LISTS). One at a time : apt refuses a second one while one works.
apt_update() {
    local skipped=() target
    for target in $APT_SKIPPED_LISTS; do skipped+=(-o "Acquire::IndexTargets::deb::$target::DefaultEnabled=false"); done
    (
        flock 8
        apt_get update -o APT::Get::List-Cleanup=0 "${skipped[@]}"
    ) 8>"${RUN_DIR:-${TMPDIR:-/tmp}}/apt-update.lock"
}

# cloud_init_runs_installer [PID] : whether cloud-init runs the installer (the user data of the server, its runcmd :
# curl … | bash), from the parents of PID (the installer by default) in $PROC : one of them is cloud-init.
# shellcheck disable=SC2120 # (the tests give it the processes of their server)
cloud_init_runs_installer() {
    local pid=${1:-$$} parent depth words=() program script
    for ((depth = 0; depth < 64; depth++)); do
        parent=$(awk '$1 == "PPid:" { print $2; exit }' "$PROC/$pid/status" 2>/dev/null || true)
        if ! [[ "$parent" =~ ^[0-9]+$ ]] || [ "$parent" -le 1 ]; then return 1; fi
        # Its program, or the script its interpreter runs : python3 /usr/bin/cloud-init modules --mode=final (its
        # command line : words ended by a NUL byte).
        words=()
        mapfile -d '' -t words 2>/dev/null <"$PROC/$parent/cmdline" || true
        program=${words[0]:-} script=${words[1]:-}
        if [ "${program##*/}" = cloud-init ] || [ "${script##*/}" = cloud-init ]; then return 0; fi
        pid=$parent
    done
    return 1
}

# cloud-init sets a new server up (its packages too) : apt waits for it. Unless cloud-init runs the installer : it waits
# for the installer then (waiting for it would wait 600 s for nothing), and its packages were done before (its modules
# run one after the other : the packages before the scripts of the user).
wait_for_cloud_init() {
    command -v cloud-init >/dev/null 2>&1 || return 0
    case "$(cloud-init status 2>/dev/null || true)" in
        *running*)
            if cloud_init_runs_installer; then
                echo "cloud-init runs the installer (user data) : no waiting for it, it waits for the installer"
            else
                echo "cloud-init still sets the server up : waiting for it"
                timeout 600 cloud-init status --wait >/dev/null 2>&1 || true
            fi
            ;;
    esac
    return 0
}

# docker_state : ok (Docker and docker compose), plugin (Docker of docker.com without its compose plugin), ubuntu
# (another Docker, the one of Ubuntu, without compose) or install (no Docker : the image of the server has none).
docker_state() {
    if command -v docker >/dev/null 2>&1; then
        if docker compose version >/dev/null 2>&1; then echo ok
        elif dpkg_has docker-ce; then echo plugin
        else echo ubuntu; fi
    else
        echo install
    fi
}

# The repository of Docker (docker.com), unless one is there already.
docker_repository() {
    if grep -rqs 'download.docker.com/linux/ubuntu' "$APT_SOURCES/sources.list" "$APT_SOURCES/sources.list.d/"; then return 0; fi
    install -m 0755 -d "$(dirname "$DOCKER_KEYRING")"
    local codename=$CODENAME checked
    # (whether the repository has this Ubuntu, while its key downloads)
    curl -fsL -o /dev/null --max-time 20 "$DOCKER_REPO/dists/$codename/Release" &
    checked=$!
    download "$DOCKER_REPO/gpg" "$DOCKER_KEYRING.part"
    mv -f "$DOCKER_KEYRING.part" "$DOCKER_KEYRING"
    chmod a+r "$DOCKER_KEYRING"
    # A new Ubuntu comes before its repository of Docker : the one of the newest LTS works on it.
    if ! wait "$checked"; then codename=noble; fi
    printf 'deb [arch=%s signed-by=%s] %s %s stable\n' "$(dpkg --print-architecture)" "$DOCKER_KEYRING" "$DOCKER_REPO" "$codename" >"$DOCKER_SOURCE"
}

# The settings of Docker, written before it starts the first time (DOCKER_SETTINGS) : a daemon.json already there
# keeps what it says (jq merges them : it comes with the packages of the installer when the server has none).
docker_settings() {
    mkdir -p "$(dirname "$DOCKER_DAEMON_JSON")"
    if [ -s "$DOCKER_DAEMON_JSON" ]; then
        command -v jq >/dev/null 2>&1 || wait_ready base packages
        local merged
        if merged=$(jq -S --argjson want "$DOCKER_SETTINGS" '$want * .' "$DOCKER_DAEMON_JSON" 2>/dev/null); then
            printf '%s\n' "$merged" >"$DOCKER_DAEMON_JSON"
        else
            warn "$DOCKER_DAEMON_JSON is not JSON : left as it is (Docker may refuse to start)."
        fi
    else
        printf '%s\n' "$DOCKER_SETTINGS" >"$DOCKER_DAEMON_JSON"
    fi
}

start_docker() {
    systemctl enable --now docker.service >/dev/null 2>&1 || systemctl start docker.service >/dev/null 2>&1 || true
    local _
    for _ in $(seq 1 300); do
        docker info >/dev/null 2>&1 && return 0
        sleep 0.2
    done
    echo "Docker does not answer after a minute (systemctl status docker)" >&2
    return 1
}
docker_version() { try docker version --format 'Docker {{.Server.Version}}'; }

# The packages the installer needs (BASE_PACKAGES, and libaio for the Oracle Instant Client), from the lists of Ubuntu
# read again : downloaded first, then installed (the lock of dpkg only for that : Docker installs at the same time).
# Says base once they are there : the jobs waiting for jq, openssl or unzip go on.
job_packages() {
    export DEBIAN_FRONTEND=noninteractive NEEDRESTART_MODE=a NEEDRESTART_SUSPEND=1
    local base=() package libaio=no
    for package in $BASE_PACKAGES; do dpkg_has "$package" || base+=("$package"); done
    # The Oracle Instant Client needs libaio (libaio1t64 from Ubuntu 24.04) : the one Ubuntu has, after the update.
    if [ "$ORACLE" = yes ] && ! oracle_installed && ! dpkg_has libaio1t64 && ! dpkg_has libaio1; then libaio=yes; fi
    if [ "${#base[@]}" -eq 0 ] && [ "$libaio" = no ]; then
        say_ready base
        job_said "Packages : installed already"
        return 0
    fi
    wait_for_cloud_init
    apt_update
    if [ "$libaio" = yes ]; then
        for package in libaio1t64 libaio1; do
            if [ -n "$(apt-cache policy "$package" 2>/dev/null | sed -n 's/^ *Candidate: *//p' | grep -vx '(none)' || true)" ]; then
                base+=("$package")
                break
            fi
        done
    fi
    if [ "${#base[@]}" -gt 0 ]; then
        apt_get install --download-only --no-install-recommends "${base[@]}"
        apt_get install --no-install-recommends "${base[@]}"
    fi
    say_ready base
    if [ "${#base[@]}" -gt 0 ]; then job_said "Packages : ${base[*]}"; else job_said "Packages : none to install"; fi
}

# docker_apt_get ARGS… : apt-get for Docker, its packages in a folder of their own (DOCKER_APT) : apt refuses a second
# download into a folder another apt downloads into (the job packages).
docker_apt_get() { apt_get -o "Dir::Cache::Archives=$DOCKER_APT/archives/" "$@"; }

# docker_from_its_repository PACKAGE… : the packages of Docker from its repository alone (the lists of the server are
# read meanwhile, by the job packages) : its lists read into DOCKER_APT, the packages downloaded without the lock of
# dpkg, then installed. Fails when they need a package of Ubuntu this server does not have.
docker_from_its_repository() {
    [ -f "$DOCKER_SOURCE" ] || return 1
    local alone=(-o "Dir::State::Lists=$DOCKER_APT/lists/" -o Dir::Cache::pkgcache= -o Dir::Cache::srcpkgcache=
        -o "Dir::Etc::SourceList=$DOCKER_SOURCE" -o Dir::Etc::SourceParts=/dev/null)
    mkdir -p "$DOCKER_APT/lists/partial" || return 1
    docker_apt_get "${alone[@]}" update &&
        docker_apt_get "${alone[@]}" install --download-only --no-install-recommends "$@" &&
        docker_apt_get "${alone[@]}" install --no-install-recommends "$@"
}

# Docker of docker.com, its settings written before it starts the first time : its packages from its repository alone
# (docker_from_its_repository) ; when they need more of Ubuntu than the server has, from the lists of the server read
# again. Says docker once Docker answers.
job_docker() {
    export DEBIAN_FRONTEND=noninteractive NEEDRESTART_MODE=a NEEDRESTART_SUSPEND=1
    local state packages=() package conflicting=()
    # (the folder of a run that did not end)
    rm -rf "$DOCKER_APT"
    state=$(docker_state)
    if [ "$state" = ok ]; then
        start_docker
        say_ready docker
        job_said "$(docker_version) : installed already"
        return 0
    fi
    mkdir -p "$DOCKER_APT/archives/partial"
    wait_for_cloud_init
    case "$state" in
        install)
            docker_repository
            read -ra packages <<<"$DOCKER_PACKAGES"
            # AppArmor on in the kernel : Docker loads the profile of its containers with apparmor_parser.
            if [ "$(cat "$SYS/module/apparmor/parameters/enabled" 2>/dev/null || true)" = Y ] && ! command -v apparmor_parser >/dev/null 2>&1; then
                packages+=(apparmor)
            fi
            # Packages of Ubuntu the ones of Docker replace.
            for package in docker.io docker-doc docker-compose docker-compose-v2 podman-docker containerd runc; do
                if dpkg_has "$package"; then conflicting+=("$package"); fi
            done
            if [ "${#conflicting[@]}" -gt 0 ]; then docker_apt_get remove "${conflicting[@]}"; fi
            docker_settings
            if ! docker_from_its_repository "${packages[@]}"; then
                echo "Docker needs packages of Ubuntu this server does not have : with the lists of the server, read again"
                apt_update
                docker_apt_get install --no-install-recommends "${packages[@]}"
            fi
            ;;
        plugin)
            docker_repository
            apt_update
            docker_apt_get install --no-install-recommends docker-compose-plugin
            ;;
        ubuntu)
            apt_update
            docker_apt_get install --no-install-recommends docker-compose-v2
            ;;
    esac
    rm -rf "$DOCKER_APT"
    start_docker
    say_ready docker
    if [ "$state" = install ]; then job_said "$(docker_version) : installed"; else job_said "$(docker_version) : docker compose added"; fi
}

# ---------------------------------------------------------------------------------------------------- downloads

# download URL FILE [big] : with retries ; a big download starts again when it stalls (under 10 KB/s for a minute).
download() {
    local url=$1 file=$2 extra=()
    if [ "${3:-}" = big ]; then extra=(--retry-all-errors --speed-limit 10240 --speed-time 60); fi
    curl -fsSL --retry 3 --retry-delay 2 --connect-timeout 20 "${extra[@]}" -o "$file" "$url"
}

# ---------------------------------------------------------------------------------------------------- the release

# The archive of the release : the one AM_PACKAGE names, or the npm package of this processor ; unpacked in releases/
# and checked (it runs here, it is the version asked for). Says release.version and release.staged.
job_release() {
    local work="$APP_ROOT/.download"
    rm -rf "$work"
    mkdir -p "$work"
    if [ -n "$PACKAGE" ]; then release_from_package "$work"; else release_from_npm "$work"; fi
    stage_release "$work/release.tgz" "$(cat "$RUN_DIR/release.version" 2>/dev/null || true)"
}

release_from_package() {
    local work=$1
    case "$PACKAGE" in
        http://* | https://* | file://*)
            download "$PACKAGE" "$work/release.tgz" big || fail "The release archive could not be downloaded : $PACKAGE"
            if download "$PACKAGE.sha256" "$work/release.tgz.sha256" 2>/dev/null; then check_sha256 "$work/release.tgz" "$work/release.tgz.sha256"; fi
            ;;
        *)
            cp "$PACKAGE" "$work/release.tgz"
            if [ -f "$PACKAGE.sha256" ]; then check_sha256 "$work/release.tgz" "$PACKAGE.sha256"; fi
            ;;
    esac
    if [ "$VERSION_WANTED" != latest ]; then printf '%s' "$VERSION_WANTED" >"$RUN_DIR/release.version"; fi
}

check_sha256() {
    local file=$1 sums=$2 wanted actual
    wanted=$(awk '{ print $1; exit }' "$sums")
    actual=$(sha256sum "$file" | awk '{ print $1 }')
    [ "$wanted" = "$actual" ] || fail "The release archive is damaged : its SHA-256 is not the one of $(basename "$sums")."
    echo "Checked : the SHA-256 of the release archive"
}

# npm_field METADATA FIELD [VERSION] : what the metadata npm gives of a package says : latest (the version npm calls
# latest), versions (all of them), tarball or integrity (of VERSION). Read by jq, or by Python while jq is not there
# yet (Ubuntu 22.04 comes without it : it comes with the packages of the installer).
npm_field() {
    local metadata=$1 field=$2 version=${3:-}
    if command -v jq >/dev/null 2>&1; then
        case "$field" in
            latest) jq -r '."dist-tags".latest // empty' "$metadata" ;;
            versions) jq -r '.versions | keys | join(", ")' "$metadata" ;;
            *) jq -r --arg v "$version" --arg f "$field" '.versions[$v].dist[$f] // empty' "$metadata" ;;
        esac
    elif command -v python3 >/dev/null 2>&1; then
        python3 -I - "$metadata" "$field" "$version" <<'EOF'
import json, sys
metadata, field, version = json.load(open(sys.argv[1])), sys.argv[2], sys.argv[3]
if field == "latest":
    print((metadata.get("dist-tags") or {}).get("latest") or "")
elif field == "versions":
    print(", ".join(sorted(metadata.get("versions") or {})))
else:
    print((((metadata.get("versions") or {}).get(version) or {}).get("dist") or {}).get(field) or "")
EOF
    else
        wait_ready base packages && npm_field "$@"
    fi
}

release_from_npm() {
    local work=$1 package="$NPM_SCOPE/api-maker-engine-linux-$ARCH" metadata="$1/metadata.json" version tarball integrity
    download "$NPM_REGISTRY/${package/\//%2f}" "$metadata" \
        || fail "The release of API Maker for linux-$ARCH could not be read from $NPM_REGISTRY ($package)."
    version=$VERSION_WANTED
    if [ "$version" = latest ]; then version=$(npm_field "$metadata" latest); fi
    [ -n "$version" ] || fail "$package has no latest version on $NPM_REGISTRY."
    [ "${version%%.*}" = "$AM_MAJOR" ] || warn "Version $version is not a version $AM_MAJOR of API Maker."
    tarball=$(npm_field "$metadata" tarball "$version")
    integrity=$(npm_field "$metadata" integrity "$version")
    [ -n "$tarball" ] || fail "API Maker $version is not published for linux-$ARCH. Published : $(npm_field "$metadata" versions)"
    printf '%s' "$version" >"$RUN_DIR/release.version"
    download "$tarball" "$work/release.tgz" big || fail "API Maker $version could not be downloaded ($tarball)."
    if [ -n "$integrity" ]; then
        command -v openssl >/dev/null 2>&1 || wait_ready base packages
        local algorithm=${integrity%%-*} actual
        actual="$algorithm-$(openssl dgst "-$algorithm" -binary "$work/release.tgz" | openssl base64 -A)"
        [ "$actual" = "$integrity" ] || fail "The download of API Maker $version is damaged : its $algorithm is not the one of npm. Run the installer again."
        echo "Checked : the $algorithm of the download"
    fi
}

# stage_release ARCHIVE [VERSION] : unpacked in releases/<version>, checked : the files of a release, this processor,
# it starts here, it keeps its data in SQLite (4.5.0 and newer), it has a built-in web server when it is asked for.
stage_release() {
    local archive=$1 expected=${2:-} work="$APP_ROOT/.download/unpacked" found machine wanted packaged said help staged
    rm -rf "$work"
    mkdir -p "$work"
    tar --warning=no-unknown-keyword -xzf "$archive" -C "$work" || fail "The release archive can not be unpacked."
    found=$(find "$work" -maxdepth 3 -type f -name api_maker_be -print -quit)
    [ -n "$found" ] || fail "The release archive holds no api_maker_be."
    found=$(dirname "$found")
    [ -f "$found/am_agent" ] || fail "The release archive holds no am_agent (the program of the sandboxes)."
    [ -d "$found/admin-panel" ] || fail "The release archive holds no admin panel (admin-panel/)."
    packaged=$(tr -d '[:space:]' <"$found/VERSION" 2>/dev/null || true)
    [ -n "$packaged" ] || fail "The release archive has no VERSION."
    if [ -n "$expected" ] && [ "$expected" != "$packaged" ]; then fail "The archive is version $packaged, $expected was asked."; fi
    # The kind of machine the program is for (e_machine of its ELF header) : x86-64 is 3e, AArch64 b7.
    machine=$(od -An -tx1 -j18 -N1 "$found/api_maker_be" | tr -d ' \n')
    case "$ARCH" in x64) wanted=3e ;; *) wanted=b7 ;; esac
    [ "$machine" = "$wanted" ] || fail "The release is for another processor than this $(uname -m) server."
    chmod 755 "$found/api_maker_be" "$found/am_agent"
    if [ -f "$found/am_tools" ]; then chmod 755 "$found/am_tools"; fi
    said=$("$found/api_maker_be" --version 2>&1) || fail "api_maker_be $packaged does not start on this server : $said"
    [ "$said" = "api_maker_be $packaged" ] || warn "api_maker_be says '$said'."
    help=$("$found/api_maker_be" --help 2>&1 || true)
    [[ "$help" == *"store copy"* ]] || fail "API Maker $packaged keeps its data in MongoDB only : this installer installs 4.5.0 or newer (AM_VERSION)."
    if [ "$PROXY" = builtin ] && [[ "$help" != *"edge check"* ]]; then
        fail "API Maker $packaged has no built-in web server : choose a newer version (AM_VERSION), or AM_PROXY=caddy."
    fi
    # An image for AWS Marketplace : a version that asks AWS License Manager for its license ; for Google Cloud
    # Marketplace, one that checks the identity of its VM ; for Microsoft Marketplace, the attested document of its
    # virtual machine. All ask the default users for a password of their own at their first sign in (their first one
    # works once).
    if making_image; then
        local how='AWS License Manager'
        [ "$IMAGE" = gcp ] && how='the identity of its VM, which Google signs'
        [ "$IMAGE" = azure ] && how='the attested document of its virtual machine, which Microsoft signs'
        LC_ALL=C grep -qaF -- "$(image_server_mark)" "$found/api_maker_be" ||
            fail "API Maker $packaged has no license of $(image_market) ($how) : an image needs a newer version (AM_VERSION)."
        LC_ALL=C grep -qaF mustChangePassword "$found/api_maker_be" ||
            fail "API Maker $packaged does not ask the default users for a password of their own at their first sign in : an image needs a newer version (AM_VERSION)."
    fi
    staged="$RELEASES/$packaged"
    mkdir -p "$RELEASES"
    rm -rf "$staged"
    mv "$found" "$staged"
    rm -rf "$APP_ROOT/.download"
    printf '%s' "$packaged" >"$RUN_DIR/release.version"
    printf '%s' "$staged" >"$RUN_DIR/release.staged"
    job_said "API Maker $packaged : downloaded, checked, ready in $staged"
}

# ---------------------------------------------------------------------------------------------------- Oracle Instant Client

# API Maker loads it when an instance of Oracle is used : a failure here is no failure of the installation.
oracle_installed() { compgen -G "$ORACLE_FOLDER/libclntsh.so*" >/dev/null; }

job_oracle() {
    if oracle_installed; then
        job_said "Oracle Instant Client : installed already ($ORACLE_FOLDER)"
        return 0
    fi
    local url=$ORACLE_X64_URL zip="$RUN_DIR/oracle.zip"
    [ "$ARCH" = arm64 ] && url=$ORACLE_ARM64_URL
    if ! download "$url" "$zip" big; then
        rm -f "$zip"
        warn "The Oracle Instant Client could not be downloaded : instances of Oracle will not connect until it is in $ORACLE_FOLDER."
        return 0
    fi
    # (unzip and libaio)
    wait_ready base packages
    if oracle_unpack "$zip"; then
        job_said "Oracle Instant Client : $ORACLE_FOLDER"
    else
        warn "The Oracle Instant Client could not be installed : instances of Oracle will not connect until it is in $ORACLE_FOLDER (its log : $RUN_DIR/oracle.log)."
    fi
    rm -f "$zip"
    return 0
}
oracle_unpack() {
    local zip=$1 work="$ORACLE_FOLDER.staging" library found
    rm -rf "$work"
    mkdir -p "$work" || return 1
    unzip -q -o "$zip" -d "$work" || return 1
    library=$(find "$work" -name 'libclntsh.so*' -print -quit)
    [ -n "$library" ] || return 1
    rm -rf "$ORACLE_FOLDER"
    mv "$(dirname "$library")" "$ORACLE_FOLDER" || return 1
    rm -rf "$work"
    # libaio1t64 (Ubuntu 24.04 and newer) has libaio.so.1t64 : the client asks for libaio.so.1.
    for found in "$LIB"/*/libaio.so.1t64; do
        if [ -e "$found" ]; then ln -sf "$found" "$(dirname "$found")/libaio.so.1" || return 1; fi
    done
    echo "$ORACLE_FOLDER" >"$ORACLE_LDCONF" || return 1
    ldconfig
}

# ---------------------------------------------------------------------------------------------------- Caddy

caddy_version() { try caddy version | awk '{ print "Caddy " $1; exit }'; }

# Caddy itself, from its releases (checked against their SHA-512) : the same on every Ubuntu. Else the package of Ubuntu.
job_caddy() {
    if command -v caddy >/dev/null 2>&1; then
        job_said "$(caddy_version) : installed already"
        return 0
    fi
    local version arch=amd64
    [ "$ARCH" = arm64 ] && arch=arm64
    version=$(curl -fsS --max-time 8 https://api.github.com/repos/caddyserver/caddy/releases/latest 2>/dev/null |
        grep -oE '"tag_name": *"v[0-9]+\.[0-9]+\.[0-9]+"' | grep -oE '[0-9]+\.[0-9]+\.[0-9]+' || true)
    version=${version:-$CADDY_VERSION}
    if ! caddy_release "$version" "$arch"; then
        echo "Caddy $version of its releases could not be installed : the package of Ubuntu"
        # (after the job packages : apt refuses two downloads into its folder at once)
        wait_job_end packages
        apt_update || true
        DEBIAN_FRONTEND=noninteractive apt_get install --no-install-recommends caddy || true
    fi
    command -v caddy >/dev/null 2>&1 || fail "Caddy could not be installed (its log : $RUN_DIR/caddy.log). Run the installer again, or AM_PROXY=builtin."
    job_said "$(caddy_version)"
}
caddy_release() {
    local version=$1 arch=$2 work base wanted
    base="https://github.com/caddyserver/caddy/releases/download/v$version"
    work=$(mktemp -d) || return 1
    if download "$base/caddy_${version}_linux_$arch.tar.gz" "$work/caddy.tar.gz" big &&
        download "$base/caddy_${version}_checksums.txt" "$work/checksums.txt"; then
        wanted=$(awk -v file="caddy_${version}_linux_$arch.tar.gz" '$2 == file { print $1 }' "$work/checksums.txt")
        if [ -n "$wanted" ] && [ "$(sha512sum "$work/caddy.tar.gz" | awk '{ print $1 }')" = "$wanted" ] &&
            tar -xzf "$work/caddy.tar.gz" -C "$work" caddy && install -m 755 "$work/caddy" "$CADDY_BIN"; then
            rm -rf "$work"
            return 0
        fi
        echo "Caddy $version : its checksum does not match, or it could not be unpacked"
    fi
    rm -rf "$work"
    return 1
}

# ---------------------------------------------------------------------------------------------------- the license

job_license() {
    command -v jq >/dev/null 2>&1 || wait_ready base packages
    local answer data
    answer=$(curl -fsS --retry 2 --max-time 60 -H 'Content-Type: application/json' \
        -d "$(jq -cn --arg key "$LICENSE_KEY" '{ t: "hKfIVfndQjOLBGJqoAIPtsXFAzQ_p_tkn", key: $key }')" "$LICENSE_CORE_URL" 2>/dev/null || true)
    data=$(jq -r '.data // empty' <<<"$answer" 2>/dev/null || true)
    [ -n "$data" ] || fail "The license key was not found (AM_LICENSE_KEY)."
    (umask 077 && printf '%s' "$data" >"$RUN_DIR/license.txt")
    job_said "License : the file of the key, ready"
}

# The MAC address of this server for the license : once API Maker runs.
reset_license_mac_address() {
    [ -n "$LICENSE_KEY" ] || return 0
    if curl -fsS --retry 2 --max-time 60 -H 'Content-Type: application/json' \
        -d "$(jq -cn --arg key "$LICENSE_KEY" '{ t: "DhZmRN2JzSgndq_J5f4d_p_tkn", key: $key }')" "$LICENSE_RESET_URL" >/dev/null 2>&1; then
        ok "The MAC address of this server is registered for the license."
    else
        warn "The MAC address could not be registered for the license : do it from the admin panel (Root settings)."
    fi
}

# ---------------------------------------------------------------------------------------------------- Redis

# docker_bridge_address : the address of the server on Docker's network (docker0), where the containers of the server,
# the sandboxes API Maker runs the code of its users in, reach it. "" when Docker has no such network.
docker_bridge_address() {
    local out
    out=$(LC_ALL=C ip -4 -o addr show dev docker0 2>/dev/null || true)
    awk '$3 == "inet" { sub(/\/.*/, "", $4); print $4; exit }' <<<"$out"
}

# Redis shares the network of the server (network_mode: host : no docker-proxy between API Maker and Redis). It listens
# on 127.0.0.1 for API Maker, and on BRIDGE (docker_bridge_address) for the sandboxes of API Maker, which reach the
# server there ("-" : should docker0 ever get another address, Redis starts without that one). No health check of
# Docker : the installer asks Redis itself.
write_redis_compose() {
    local image=$1 port=$2 password=$3 bridge=${4:-} bind=127.0.0.1 where
    where="127.0.0.1:$port of the server"
    if [ -n "$bridge" ]; then
        bind="127.0.0.1 -$bridge"
        where="127.0.0.1:$port of the server, and $bridge:$port (docker0) for the sandboxes of API Maker"
    fi
    cat >"$REDIS_COMPOSE" <<EOF
# Written by the API Maker installer : the Redis of API Maker, on $where (the network of the server : no docker-proxy
# between API Maker and Redis).
services:
    redis_api_maker:
        image: '$image'
        restart: always
        container_name: $REDIS_CONTAINER
        network_mode: host
        command: redis-server --bind $bind --port $port --loglevel warning --requirepass $password
        volumes:
            - $DOCKER_DATA/redis_api_maker:/data
        logging:
            driver: "json-file"
            options:
                max-size: "5m"
                max-file: "3"
EOF
    chmod 600 "$REDIS_COMPOSE"
}

compose() { docker compose --project-name "$COMPOSE_PROJECT" "$@"; }

# pull_image IMAGE : the image, downloaded unless it is there (3 tries).
pull_image() {
    docker image inspect "$1" >/dev/null 2>&1 && return 0
    local try
    for try in 1 2 3; do
        docker pull -q "$1" && return 0
        sleep $((try * 5))
    done
    echo "the image $1 could not be downloaded" >&2
    return 1
}

# redis_cli CONTAINER PORT PASSWORD ARGS… : redis-cli in the container (the password in the environment of the command).
redis_cli() {
    local container=$1 port=$2 password=$3
    shift 3
    REDISCLI_AUTH="$password" docker exec -e REDISCLI_AUTH "$container" redis-cli --no-auth-warning -h 127.0.0.1 -p "$port" "$@"
}
redis_wait() {
    local _ out
    for _ in $(seq 1 240); do
        out=$(redis_cli "$1" "$2" "$3" PING 2>/dev/null || true)
        grep -qx PONG <<<"${out//$'\r'/}" && return 0
        sleep 0.25
    done
    echo 'Redis does not answer after a minute' >&2
    return 1
}

job_redis() {
    local bridge
    wait_ready docker docker
    pull_image "$REDIS_IMAGE"
    # An image : its image only. Each server made from it starts Redis with a password of its own.
    if making_image; then
        job_said "Redis $REDIS_IMAGE : downloaded (each server made from the image starts it, with a password of its own)"
        return 0
    fi
    mkdir -p "$DOCKER_DATA/redis_api_maker"
    bridge=$(docker_bridge_address)
    write_redis_compose "$REDIS_IMAGE" "$REDIS_PORT" "$REDIS_PASSWORD" "$bridge"
    # (the container of an earlier run : made again with these settings)
    if docker container inspect "$REDIS_CONTAINER" >/dev/null 2>&1; then
        compose -f "$REDIS_COMPOSE" down >/dev/null 2>&1 || true
        docker rm -f "$REDIS_CONTAINER" >/dev/null 2>&1 || true
    fi
    compose -f "$REDIS_COMPOSE" up -d
    redis_wait "$REDIS_CONTAINER" "$REDIS_PORT" "$REDIS_PASSWORD"
    if [ -n "$bridge" ]; then
        job_said "Redis $REDIS_IMAGE : 127.0.0.1:$REDIS_PORT, and $bridge:$REDIS_PORT for the sandboxes"
    else
        job_said "Redis $REDIS_IMAGE : 127.0.0.1:$REDIS_PORT (Docker has no docker0 : the sandboxes of API Maker do not reach it)"
    fi
}

# ---------------------------------------------------------------------------------------------------- ufw

# (The outputs are read whole first : with pipefail, a reader that stops early, like head or grep -q, makes the command
# that still writes fail, and the answer with it.)
ufw_active() {
    local status
    command -v ufw >/dev/null 2>&1 || return 1
    status=$(LC_ALL=C ufw status 2>/dev/null || true)
    [[ "$status" == "Status: active"* ]]
}
# ufw_has_rule PORT : ufw has a rule of its own for PORT (allow, deny, from some addresses only…).
ufw_has_rule() {
    local status
    status=$(LC_ALL=C ufw status 2>/dev/null || true)
    awk -v p="$1" 'NR > 1 && ($1 == p || $1 == p "/tcp") { found = 1 } END { exit !found }' <<<"$status"
}

# With ufw on, the ports API Maker answers on are let in (a port ufw has a rule for keeps it). Redis is not : only its
# sandboxes reach it (sandboxes_reach_redis).
open_firewall() {
    [ "$FIREWALL" = yes ] && ufw_active || return 0
    local wanted=() line port what
    case "$PROXY" in
        caddy | builtin)
            wanted+=("80 web" "443 web")
            if [ "$SSL" = no ]; then wanted+=("$PROXY_API_PORT APIs" "$PROXY_WS_PORT web sockets"); fi
            ;;
        none) wanted+=("$API_PORT APIs and web sockets" "$PANEL_PORT admin panel") ;;
    esac
    for line in "${wanted[@]}"; do
        port=${line%% *}
        what=${line#* }
        if ufw_has_rule "$port"; then continue; fi
        if ufw allow "$port/tcp" comment "API Maker : $what" >>"$INSTALL_LOG" 2>&1; then
            ok "ufw : port $port ($what) allowed"
        else
            warn "ufw : port $port ($what) could not be allowed (ufw allow $port/tcp)."
        fi
    done
    return 0
}

# The sandboxes of API Maker (the containers of docker0) reach Redis on the address of the server on Docker's network.
# Redis is on the network of the server, behind ufw : without a rule, every call of a sandbox to it waits for an answer
# ufw never sends. With ufw, on or off (its rules wait until it is on : ufw turned on later breaks nothing), the rule is
# added ; a rule of docker0 of the person for that port, or for every port, stays as it is. AM_FIREWALL=no : what to run.
# The Redis of API Maker given : none here (the sandboxes reach the one given as API Maker does).
sandboxes_reach_redis() {
    [ "$LOCAL_REDIS" = yes ] || return 0
    command -v ufw >/dev/null 2>&1 || return 0
    [ -n "$(docker_bridge_address)" ] || return 0
    local rule="allow in on docker0 to any port $REDIS_PORT proto tcp" added
    if [ "$FIREWALL" != yes ]; then
        if ufw_active; then warn "ufw : the sandboxes of API Maker reach Redis once ufw lets them : ufw $rule"; fi
        return 0
    fi
    added=$(LC_ALL=C ufw show added 2>/dev/null || true)
    if grep -Eq "^ufw [a-z]+ in on docker0( comment .*)?\$|^ufw [a-z]+ in on docker0 .*port $REDIS_PORT( |\$)" <<<"$added"; then
        return 0
    fi
    # shellcheck disable=SC2086
    if ufw $rule comment "API Maker : Redis, for its sandboxes" >>"$INSTALL_LOG" 2>&1; then
        ok "ufw : the sandboxes of API Maker (docker0) reach Redis on port $REDIS_PORT"
    else
        warn "ufw : the sandboxes of API Maker could not be let in to Redis (ufw $rule)."
    fi
    return 0
}

# ---------------------------------------------------------------------------------------------------- jobs of the run

start_jobs() {
    write_apt_conf
    # The first start of a server made from an image : what is of this server alone (its swap and kernel for its cores
    # and memory, its Redis with a password of its own) ; the rest is in the image.
    # (the Redis of API Maker given : none installed)
    if [ "$FIRST_BOOT" = yes ]; then
        section "This server : everything at once"
        job system "Swap and kernel" job_system
        job docker "Docker" job_docker
        if [ "$LOCAL_REDIS" = yes ]; then job redis "Redis" job_redis; fi
    else
        if making_image; then section "The image : everything at once"; else section "Installation : everything at once"; fi
        # (an image : the swap and the kernel are of each server made from it, sized at its first start)
        if ! making_image; then job system "Swap and kernel" job_system; fi
        job docker "Docker" job_docker
        job packages "Packages" job_packages
        job release "API Maker" job_release
        if [ "$LOCAL_REDIS" = yes ]; then job redis "Redis" job_redis; fi
        if [ "$ORACLE" = yes ]; then job oracle "Oracle Instant Client" job_oracle; fi
        if [ "$PROXY" = caddy ]; then job caddy "Caddy" job_caddy; fi
        if [ -n "$LICENSE_KEY" ]; then job license "License" job_license; fi
    fi
    local name titles=''
    for name in "${JOB_NAMES[@]}"; do titles="${titles:+$titles, }${JOB_TITLE[$name]}"; done
    printf '⏳  %s…\n' "$titles"
    start_ticker
}

# ---------------------------------------------------------------------------------------------------- API Maker

# (not AM_VERSION : the variables AM_… are the settings a person gives, read in main, never written here)
RELEASE_VERSION='' # the version installed
STAGED=''          # the folder of the version in releases/
API_URL=''
WS_URL=''
PANEL_URL=''

work_out_urls() {
    # A server made from an image : the address its browsers use, whatever it is (__ip_address__ : API Maker puts the
    # host the browser asked for in its place). An instance of EC2, or a VM of Compute Engine, without an address of its
    # own gets another public address when it starts again.
    local address=$SERVER_IP
    [ -n "$IMAGE" ] && address=__ip_address__
    if [ "$PROXY" = builtin ] && [ "$SSL" = ip ]; then
        API_URL="https://$address" WS_URL="wss://$address" PANEL_URL="https://$address"
    elif [ "$PROXY" != none ] && [ "$SSL" = yes ]; then
        API_URL="https://$API_DOMAIN" WS_URL="wss://$WS_DOMAIN" PANEL_URL="https://$PANEL_DOMAIN"
    elif [ "$PROXY" != none ]; then
        API_URL="http://$address:$PROXY_API_PORT" WS_URL="ws://$address:$PROXY_WS_PORT" PANEL_URL="http://$address"
    else
        API_URL="http://$address:$API_PORT" WS_URL="ws://$address:$API_PORT" PANEL_URL="http://$address:$PANEL_PORT"
    fi
    # BE_HOST_PORT given (ex : a load balancer in front of the servers) : where the APIs and their web sockets are.
    local given_url=${GIVEN[BE_HOST_PORT]:-${GIVEN[am__BE_HOST_PORT]:-}}
    if [ -n "$given_url" ]; then
        API_URL=$given_url
        case "$given_url" in
            https://*) WS_URL="wss://${given_url#https://}" ;;
            http://*) WS_URL="ws://${given_url#http://}" ;;
            *) WS_URL=$given_url ;;
        esac
    fi
    return 0
}

# shown URL : an address of API Maker as a person reads it : the address of this server in place of __ip_address__.
shown() { printf '%s' "${1//__ip_address__/${SERVER_IP:-<the address of this server>}}"; }

# The settings of API Maker : the installer's, with the ones given to it (with_given).
write_env() {
    local lines
    lines=$(cat <<EOF
# The settings of API Maker v4 (api_maker_be_rust), written by its installer : they override the defaults of the "am"
# settings ("__" goes into an object : am__logs__enableLogs=false is am.logs.enableLogs). Restart API Maker after a
# change : systemctl restart $SERVICE

# Where the admin panel (and the browsers of your users) reach API Maker : its web sockets too, ws:// or wss://.
BE_HOST_PORT="$API_URL" # 👈 http://127.0.0.1:$DEFAULT_API_PORT or https://example.com

am__serverName=$SERVER_NAME
am__logFilePath=$LOG_FILE
am__port=$API_PORT # the APIs and the web sockets
am__adminPanel__folder="$CURRENT/admin-panel" # API Maker serves its admin panel from this folder…
am__adminPanel__port=$PANEL_PORT # …on this port
am__oracleClientPath=$ORACLE_FOLDER
am__dataStore="sqlite:$DATA_DIR/api_maker.db" # 👈 API Maker's data : SQLite inside API Maker (keep the folder : it is the data)
am__logs__dataStore="sqlite:$DATA_DIR/api_maker_logs.db" # the logs and the analytics, in a file of their own
am__redisInternal='{"nodes": [{port:$REDIS_PORT, host:"127.0.0.1", pass: "$REDIS_PASSWORD"}]}'
am__redisExternal='{"nodes": [{port:$REDIS_PORT, host:"127.0.0.1", pass: "$REDIS_PASSWORD"}], redisValueExpireInSeconds: 7200, maxCharsResToCache: 1000000}'
am__passCommunication="$PASS_COMMUNICATION"
am__passJWT="$PASS_JWT"
am__passDBEncryptDecrypt="$PASS_DB" # 👈 32 characters : the data of the databases and of the git repositories is encrypted with it.
EOF
    )
    # A server made from an image : its root user and first administrator, with a first password of this server alone,
    # which they change at their first sign in.
    if [ "$FIRST_BOOT" = yes ]; then
        lines+=$'\n'"am__importDefaultUsers=\"$DEFAULT_USERS_FILE\" # the users of the first start : their first password works once"
    fi
    (
        umask 077
        with_given "$lines" >"$ENV_FILE.new"
    )
    chmod 600 "$ENV_FILE.new"
    mv -f "$ENV_FILE.new" "$ENV_FILE"
    ok "Settings written : $ENV_FILE"
}

# A word of a command line of systemd : % and $ are its own, a word with a space is quoted.
systemd_word() {
    local word=${1//%/%%}
    word=${word//\$/\$\$}
    if [[ "$word" =~ [[:space:]\"\'\\] ]]; then
        word=${word//\\/\\\\}
        word=${word//\"/\\\"}
        printf '"%s"' "$word"
    else
        printf '%s' "$word"
    fi
}

write_services() {
    mkdir -p "$SERVICE_FOLDER" "$SYSTEMD_DIR"
    open_file_limits
    local start back_off='' logrotate name
    start="$(systemd_word "$CURRENT/api_maker_be") $(systemd_word "--appRoot=$APP_ROOT") $(systemd_word "--envPath=$ENV_FILE")"
    if [ "$SYSTEMD_VERSION" -ge 254 ]; then
        back_off="# After each crash in a row it waits a bit longer, up to 30 seconds.
RestartSteps=10
RestartMaxDelaySec=30s"
    fi
    cat >"$SYSTEMD_DIR/$SERVICE.service" <<EOF
# Written by the API Maker installer : API Maker v4, run by systemd. It starts when the server boots and again whenever
# it stops; what it prints goes to $LOG_FILE. The settings of API Maker are in $ENV_FILE.

[Unit]
Description=API Maker
Documentation=https://docs.apimaker.dev
Wants=network-online.target
After=network-online.target docker.service
# It never gives up : a database which is down for a while must not leave API Maker stopped.
StartLimitIntervalSec=0

[Service]
Type=exec
User=root
WorkingDirectory=$APP_ROOT
EnvironmentFile=$SERVICE_FOLDER/$SERVICE.env
# One process : the APIs, the web sockets and the admin panel, on every core of the server.
ExecStart=$start
StandardOutput=append:$LOG_FILE
StandardError=append:$LOG_FILE
Restart=always
RestartSec=1s
$back_off
# SIGTERM : the requests in flight finish, the clients of the web sockets are taken out of Redis and closed, the logs
# are written, the schedulers stop. The process gives that a minute at the most : it is killed after 90 seconds.
KillMode=mixed
TimeoutStopSec=90s
# Every client of the web sockets is an open file : as many as the firewall of the machine tracks (the installer).
LimitNOFILE=$OPEN_FILES
LimitNPROC=infinity
# Threads and processes : as many as the kernel allows (systemd gives a service 15 % of that : a thousand or two on a
# small server, for every thread and program of the service together).
TasksMax=infinity

[Install]
WantedBy=multi-user.target
EOF
    # The language and time zone of the shell the installer runs in go with API Maker : dates and numbers stay what
    # they are for code that formats them.
    {
        echo "# Written by the API Maker installer : the environment of $SERVICE.service. The settings of API Maker are in $ENV_FILE."
        echo "HOME=\"$HOME_DIR\""
        echo "PATH=\"/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin\""
        for name in LANG LANGUAGE LC_ALL LC_CTYPE LC_NUMERIC LC_TIME LC_COLLATE LC_MONETARY LC_MESSAGES TZ; do
            if [ -n "${!name:-}" ]; then printf '%s="%s"\n' "$name" "${!name//\"/}"; fi
        done
    } >"$SERVICE_FOLDER/$SERVICE.env"
    chmod 600 "$SERVICE_FOLDER/$SERVICE.env"
    logrotate=$(command -v logrotate || echo /usr/sbin/logrotate)
    cat >"$SERVICE_FOLDER/logrotate.conf" <<EOF
# Written by the API Maker installer : the log of API Maker is rotated past 50 MB, the last 10 are kept compressed.
# systemd keeps it open : it is copied, then emptied (copytruncate).
$LOG_FILE {
    size 50M
    rotate 10
    compress
    copytruncate
    missingok
    notifempty
    su root root
}
EOF
    cat >"$SYSTEMD_DIR/$LOGROTATE_SERVICE.service" <<EOF
# Written by the API Maker installer : rotates the log of API Maker, run by $LOGROTATE_SERVICE.timer.

[Unit]
Description=Rotate the log of API Maker

[Service]
Type=oneshot
ExecStart=$logrotate --state $SERVICE_FOLDER/logrotate.status $SERVICE_FOLDER/logrotate.conf
EOF
    cat >"$SYSTEMD_DIR/$LOGROTATE_SERVICE.timer" <<EOF
# Written by the API Maker installer : checks the size of the log of API Maker every 5 minutes.

[Unit]
Description=Rotate the log of API Maker

[Timer]
OnCalendar=*:0/5
AccuracySec=30s

[Install]
WantedBy=timers.target
EOF
    # (one reload for every unit the installer wrote : Caddy's too, written before)
    systemctl daemon-reload
    if [ "$PROXY" = caddy ]; then systemctl enable --quiet "$SERVICE" caddy; else systemctl enable --quiet "$SERVICE"; fi
    systemctl enable --quiet --now "$LOGROTATE_SERVICE.timer"
    ok "systemd : $SERVICE.service (up to $OPEN_FILES open files), $LOGROTATE_SERVICE.timer"
}

# Points `current` at the version, all at once (Deploy API Maker of the admin panel moves it the same way).
switch_to() {
    ln -sfn "$1" "$CURRENT.next"
    mv -T "$CURRENT.next" "$CURRENT"
}

# wait_until_up [SECONDS] : API Maker answers on its port (its page at /), and its admin panel (four tries a second,
# 150 seconds by default) ; after 10 seconds it gives up sooner when systemd says API Maker stops again and again.
wait_until_up() {
    local tries=$((${1:-150} * 4)) try
    for try in $(seq 1 "$tries"); do
        if curl -fsS -o /dev/null --max-time 3 "http://127.0.0.1:$API_PORT/" 2>/dev/null &&
            curl -fsS -o /dev/null --max-time 3 "http://127.0.0.1:$PANEL_PORT/" 2>/dev/null; then
            return 0
        fi
        if [ "$try" -gt 40 ] && ! systemctl is-active --quiet "$SERVICE" &&
            [ "$(systemctl show -p NRestarts --value "$SERVICE" 2>/dev/null || echo 0)" -gt 3 ]; then
            return 1
        fi
        sleep 0.25
    done
    return 1
}

start_api_maker() {
    local log_from started=$SECONDS
    switch_to "$STAGED"
    log_from=$(stat -c %s "$LOG_FILE" 2>/dev/null || echo 0)
    printf '⏳  Starting API Maker %s…\n' "$RELEASE_VERSION"
    systemctl restart "$SERVICE" >>"$INSTALL_LOG" 2>&1 || true
    if wait_until_up 150; then
        ok "API Maker $RELEASE_VERSION answers on port $API_PORT, its admin panel on port $PANEL_PORT ${C_DIM}($((SECONDS - started)) s)${C_OFF}"
        return 0
    fi
    printf '%s❌  API Maker %s did not start. The end of its log :%s\n' "$C_RED" "$RELEASE_VERSION" "$C_OFF" >&2
    tail -c +"$((log_from + 1))" "$LOG_FILE" 2>/dev/null | tail -n 40 | sed 's/^/    /' >&2 || true
    fail "API Maker $RELEASE_VERSION did not start : systemctl status $SERVICE ; tail -n 100 $LOG_FILE. Run the installer again once the cause is gone."
}

prune_releases() {
    local running old
    running=$(readlink -f "$CURRENT")
    # The newest first : the running one and the ones before it are kept.
    while IFS= read -r old; do
        [ -n "$old" ] || continue
        [ "$(readlink -f "$old")" = "$running" ] && continue
        rm -rf "$old"
    done < <(ls -1dt "$RELEASES"/*/ 2>/dev/null | sed 's#/$##' | tail -n +$((KEEP_RELEASES + 1)))
    return 0
}

# ---------------------------------------------------------------------------------------------------- the built-in web server

EDGE_REVISION=''

# The kernel encrypts the connections once their TLS handshake is over (kernel TLS) : its module, now and at every boot.
load_tls_module() {
    if [ "$IN_CONTAINER" = 1 ]; then
        note "This server is a container : the kernel of its host decides whether kernel TLS is there."
        return 0
    fi
    if [ -d "$SYS/module/tls" ] || modprobe tls >/dev/null 2>&1; then
        ok "Kernel TLS : the module of the kernel is loaded"
    else
        warn "The kernel has no TLS module : the built-in web server encrypts in API Maker itself (slower)."
    fi
    [ "$(cat "$TLS_MODULE_FILE" 2>/dev/null || true)" = tls ] || echo tls >"$TLS_MODULE_FILE"
}

# The settings of the built-in web server, written before API Maker starts (it reads them as it starts, and whenever
# they change), checked by the program of the version about to start.
write_edge() {
    [ "$PROXY" = builtin ] || return 0
    mkdir -p "$EDGE_DIR" "$LOGS/edge"
    chmod 700 "$EDGE_DIR"
    load_tls_module
    local mode=ip admin='' api='' ws='' https_ip=false public='[]' body check said how
    if [ "$SSL" = yes ] && [ "$PANEL_DOMAIN" = "$API_DOMAIN" ] && [ "$API_DOMAIN" = "$WS_DOMAIN" ]; then
        mode=oneDomain admin=$PANEL_DOMAIN
    elif [ "$SSL" = yes ]; then
        mode=domains admin=$PANEL_DOMAIN api=$API_DOMAIN ws=$WS_DOMAIN
    elif [ "$SSL" = ip ]; then
        https_ip=true public="[\"$SERVER_IP\"]"
    fi
    body=$(jq -n --arg mode "$mode" --arg admin "$admin" --arg api "$api" --arg ws "$ws" --argjson httpsIp "$https_ip" \
        --argjson public "$public" --arg log "$LOGS/edge/access.log" '
        {enabled: true, revision: "", managedBy: "installer",
         apiMaker: ({mode: $mode}
            + (if $admin != "" then {adminDomain: $admin} else {} end)
            + (if $api != "" then {apiDomain: $api, wsDomain: $ws} else {} end)
            + (if $httpsIp then {httpsOnIp: true, publicAddresses: $public} else {} end)),
         tls: {importCertificates: []},
         acceptProxyProtocolFrom: [],
         accessLog: {file: $log}}')
    EDGE_REVISION="in-$(printf '%s' "$body" | sha256sum | cut -c1-16)"
    # Checked by the program about to start, in a folder of its own.
    check=$(mktemp -d)
    jq --arg r "$EDGE_REVISION" '.revision = $r' <<<"$body" >"$check/edge.json"
    if ! said=$("$STAGED/api_maker_be" edge check --envPath="$ENV_FILE" --appRoot="$APP_ROOT" --folder="$check" 2>&1); then
        rm -rf "$check"
        printf '%s\n' "$said" | sed 's/^/    /' >&2
        fail "API Maker refuses these settings of its built-in web server."
    fi
    install -m 600 "$check/edge.json" "$EDGE_FILE"
    rm -rf "$check"
    how=$mode
    [ "$https_ip" = true ] && how="$mode, HTTPS on the address"
    ok "Settings of the built-in web server written : $EDGE_FILE ($how)"
}

# Once API Maker runs : the installer waits until it says it runs these settings, and checks API Maker through them.
finish_edge() {
    # (four tries a second, 60 seconds ; then two a second for the certificates, 90 seconds for them all)
    local try applied='' refused='' waiting='' why domain state tries=180
    printf '⏳  Waiting for API Maker to apply the settings of its built-in web server…\n'
    for try in $(seq 1 240); do
        applied=$(try jq -r '.appliedRevision // ""' "$EDGE_STATUS")
        refused=$(try jq -r '.failedRevision // ""' "$EDGE_STATUS")
        waiting=$(try jq -r '[.listeners[]? | select(.state != "listening") | "\(.port) (\(.error))"] | join(", ")' "$EDGE_STATUS")
        [ "$refused" = "$EDGE_REVISION" ] && break
        [ "$applied" = "$EDGE_REVISION" ] && [ -z "$waiting" ] && break
        sleep 0.25
    done
    if [ "$applied" != "$EDGE_REVISION" ] || [ -n "$waiting" ]; then
        why="API Maker did not apply the settings of its built-in web server in 60 seconds"
        [ "$refused" = "$EDGE_REVISION" ] && why="API Maker refused the settings of its built-in web server : $(try jq -r '[.problems[]? | "\(.file) \(.at) : \(.message)"] | join("; ")' "$EDGE_STATUS")"
        [ "$applied" = "$EDGE_REVISION" ] && [ -n "$waiting" ] && why="The built-in web server waits for port(s) $waiting : another program holds them"
        fail "$why"
    fi
    ok "API Maker's built-in web server runs ($EDGE_REVISION)"
    if [ "$(try jq -r '.kernelTls.on' "$EDGE_STATUS")" = true ]; then
        ok "Kernel TLS : the kernel encrypts the connections"
    elif [ -n "$(try jq -r '.kernelTls.reason // ""' "$EDGE_STATUS")" ] && [ "$SSL" != no ]; then
        warn "Kernel TLS is off : $(try jq -r '.kernelTls.reason' "$EDGE_STATUS")"
    fi
    # Its certificates : a certificate still being ordered is a warning (90 seconds for them all).
    for domain in $([ "$SSL" = yes ] && printf '%s\n' "$PANEL_DOMAIN" "$API_DOMAIN" "$WS_DOMAIN" | sort -u); do
        while :; do
            state=$(try jq -r --arg d "$domain" '[.certificates[]? | select(.names | index($d))] | first | .state // ""' "$EDGE_STATUS")
            case "$state" in valid | expiring) break ;; esac
            [ "$tries" -le 0 ] && break
            tries=$((tries - 1))
            sleep 0.5
        done
        case "$state" in
            valid | expiring) ok "Certificate of $domain" ;;
            *) warn "The certificate of $domain is not issued yet (${state:-not ordered yet}) : HTTPS on $domain answers once it is. The Web Server page of the admin panel follows it." ;;
        esac
    done
    if [ "$SSL" = no ]; then
        if curl -fsS -o /dev/null --max-time 5 "http://127.0.0.1:$PROXY_API_PORT/"; then ok "API Maker answers through it on port $PROXY_API_PORT"; else warn "API Maker does not answer on port $PROXY_API_PORT yet"; fi
    fi
    return 0
}

# ---------------------------------------------------------------------------------------------------- Caddy, its files

# The Caddyfile, checked by Caddy before it is used.
write_caddyfile() {
    local api_site ws_site panel_site file="$CADDYFILE.new"
    if [ "$SSL" = yes ]; then
        api_site=$API_DOMAIN ws_site=$WS_DOMAIN panel_site=$PANEL_DOMAIN
    else
        api_site=":$PROXY_API_PORT" ws_site=":$PROXY_WS_PORT" panel_site=":80"
    fi
    {
        cat <<EOF
# Written by the API Maker installer. The APIs and the web sockets are one port of API Maker ($API_PORT); the admin
# panel is its port $PANEL_PORT. Apply a change : systemctl restart caddy
{
    admin off
    log {
        level ERROR
        output discard
    }
}

$api_site {
    reverse_proxy 127.0.0.1:$API_PORT
}
EOF
        if [ "$ws_site" != "$api_site" ]; then
            cat <<EOF

$ws_site {
    reverse_proxy 127.0.0.1:$API_PORT
}
EOF
        fi
        cat <<EOF

$panel_site {
    reverse_proxy 127.0.0.1:$PANEL_PORT
}
EOF
    } >"$file"
    if ! caddy validate --config "$file" --adapter caddyfile >>"$INSTALL_LOG" 2>&1; then
        fail "The Caddyfile the installer wrote ($file) is not valid : see $INSTALL_LOG"
    fi
    mv -f "$file" "$CADDYFILE"
    ok "Caddyfile written : $CADDYFILE"
}

# Caddy, run by systemd with this Caddyfile : it starts with the server again after a reboot.
write_caddy_service() {
    local caddy packaged='' folder
    caddy=$(command -v caddy)
    for folder in $SYSTEMD_UNITS; do [ -f "$folder/caddy.service" ] && packaged=yes; done
    if [ -n "$packaged" ]; then
        mkdir -p "$SYSTEMD_DIR/caddy.service.d"
        cat >"$SYSTEMD_DIR/caddy.service.d/api-maker.conf" <<EOF
# Written by the API Maker installer : Caddy serves $CADDYFILE.
[Service]
User=root
Group=root
ExecStart=
ExecStart=$caddy run --environ --config $CADDYFILE --adapter caddyfile
ExecReload=
# Two open files for every client it passes on to API Maker.
LimitNOFILE=$CADDY_OPEN_FILES
EOF
    else
        cat >"$SYSTEMD_DIR/caddy.service" <<EOF
# Written by the API Maker installer : Caddy in front of API Maker, with $CADDYFILE.
[Unit]
Description=Caddy
Documentation=https://caddyserver.com/docs/
After=network-online.target
Wants=network-online.target

[Service]
Type=notify
User=root
Group=root
ExecStart=$caddy run --environ --config $CADDYFILE --adapter caddyfile
TimeoutStopSec=5s
# Two open files for every client it passes on to API Maker.
LimitNOFILE=$CADDY_OPEN_FILES
Restart=always
RestartSec=2s
AmbientCapabilities=CAP_NET_ADMIN CAP_NET_BIND_SERVICE

[Install]
WantedBy=multi-user.target
EOF
    fi
    # (systemd reads it with the units of API Maker : write_services)
}

# caddy_started PID : Caddy, started while API Maker starts (systemctl restart caddy, the process PID), runs. It answers
# the clients once API Maker does ; its certificates are ordered meanwhile.
caddy_started() {
    wait "$1" || fail "Caddy did not start : systemctl status caddy ; journalctl -u caddy -n 50"
    if [ "$SSL" = yes ]; then
        ok "Caddy runs : HTTPS for $(printf '%s\n' "$API_DOMAIN" "$WS_DOMAIN" "$PANEL_DOMAIN" | sort -u | paste -sd' ' -)"
    else
        ok "Caddy runs : ports 80, $PROXY_API_PORT and $PROXY_WS_PORT"
    fi
}

# A run done again with another AM_PROXY : the Caddy of the earlier run gives its ports.
caddy_off() {
    [ -f "$SYSTEMD_DIR/caddy.service.d/api-maker.conf" ] || grep -qs "$CADDYFILE" "$SYSTEMD_DIR/caddy.service" || return 0
    systemctl is-enabled --quiet caddy 2>/dev/null || systemctl is-active --quiet caddy 2>/dev/null || return 0
    try systemctl disable --quiet --now caddy
    ok "Caddy of the earlier run stopped and disabled"
}

# ---------------------------------------------------------------------------------------------------- the installation, in order

install_api_maker() {
    RELEASE_VERSION=$(cat "$RUN_DIR/release.version")
    STAGED=$(cat "$RUN_DIR/release.staged")
    section "API Maker $RELEASE_VERSION"
    mkdir -p "$DATA_DIR"
    chmod 700 "$DATA_DIR"
    if [ -f "$RUN_DIR/license.txt" ]; then
        install -m 600 "$RUN_DIR/license.txt" "$APP_ROOT/license.txt"
        ok "License file written : $APP_ROOT/license.txt"
    fi
    work_out_urls
    if [ "$FIRST_BOOT" = yes ]; then write_default_users; fi
    write_env
    if [ "$PROXY" = caddy ]; then
        open_file_limits
        write_caddyfile
        write_caddy_service
    else
        caddy_off
    fi
    write_services
    write_edge
    # Caddy starts while API Maker starts ; the MAC address of the server is registered for the license while the
    # built-in web server applies its settings.
    local caddy='' mac=''
    if [ "$PROXY" = caddy ]; then
        systemctl restart caddy >>"$INSTALL_LOG" 2>&1 &
        caddy=$!
    fi
    start_api_maker
    if [ -n "$LICENSE_KEY" ]; then
        (IN_JOB=1; reset_license_mac_address) >"$RUN_DIR/license-mac.out" 2>&1 &
        mac=$!
    fi
    case "$PROXY" in
        caddy) caddy_started "$caddy" ;;
        builtin) finish_edge ;;
    esac
    open_firewall
    sandboxes_reach_redis
    prune_releases
    if [ -n "$mac" ]; then
        wait "$mac" || true
        cat "$RUN_DIR/license-mac.out"
    fi
    set_state installed "$RELEASE_VERSION"
    # The first start of a server made from an image is over : its service does not run again (its condition, the
    # state image, says so too).
    if [ "$FIRST_BOOT" = yes ]; then
        try systemctl disable --quiet "$FIRST_BOOT_SERVICE.service"
        write_first_sign_in
    fi
    return 0
}

# ---------------------------------------------------------------------------------------------------- an image (AM_IMAGE)

# image_market : the marketplace the image is sold on.
image_market() {
    case "$IMAGE" in
        gcp) printf 'Google Cloud Marketplace' ;;
        azure) printf 'Microsoft Marketplace' ;;
        *) printf 'AWS Marketplace' ;;
    esac
}
# image_license_key : the first line of license.txt of the image : what API Maker reads to confirm its license there.
image_license_key() {
    case "$IMAGE" in
        gcp) printf '%s' "$GCP_LICENSE_KEY" ;;
        azure) printf '%s' "$AZURE_LICENSE_KEY" ;;
        *) printf '%s' "$AWS_LICENSE_KEY" ;;
    esac
}
# image_server_mark : what api_maker_be holds when it confirms its license on the cloud of the image (AWS_SERVER_MARK).
image_server_mark() {
    case "$IMAGE" in
        gcp) printf '%s' "$GCP_SERVER_MARK" ;;
        azure) printf '%s' "$AZURE_SERVER_MARK" ;;
        *) printf '%s' "$AWS_SERVER_MARK" ;;
    esac
}
# instance_words : what a server made from the image is.
instance_words() {
    case "$IMAGE" in
        gcp) printf 'VM' ;;
        azure) printf 'virtual machine' ;;
        *) printf 'EC2 instance' ;;
    esac
}

# azure_metadata PATH : what the Instance Metadata Service of this Azure virtual machine says of it (PATH below
# metadata/instance, as text) ; "" when this server is none. It answers on an address of the virtual machine itself, and
# never through a proxy : nothing leaves it.
azure_metadata() {
    curl -fsS --connect-timeout 1 --max-time 2 --noproxy '*' -H 'Metadata: true' "$AZURE_METADATA_URL/$1?api-version=$AZURE_METADATA_VERSION&format=text" 2>/dev/null || true
}

# gce_metadata PATH : what the metadata server of this Compute Engine VM says of it ("" when this server is none). It
# answers on an address of the VM itself : nothing leaves it.
gce_metadata() {
    curl -fsS --connect-timeout 1 --max-time 2 -H 'Metadata-Flavor: Google' "$GCE_METADATA_URL/$1" 2>/dev/null || true
}

# instance_metadata PATH : what the metadata service of this EC2 instance says of it (IMDSv2, else IMDSv1) ; "" when
# this server is no EC2 instance. The service answers on an address of the instance itself : nothing leaves it.
instance_metadata() {
    local token
    token=$(curl -fsS --connect-timeout 1 --max-time 2 -X PUT -H 'X-aws-ec2-metadata-token-ttl-seconds: 60' "$IMDS_URL/latest/api/token" 2>/dev/null || true)
    if [ -n "$token" ]; then
        curl -fsS --connect-timeout 1 --max-time 2 -H "X-aws-ec2-metadata-token: $token" "$IMDS_URL/latest/meta-data/$1" 2>/dev/null || true
    else
        curl -fsS --connect-timeout 1 --max-time 2 "$IMDS_URL/latest/meta-data/$1" 2>/dev/null || true
    fi
}

# read_instance [KIND] : INSTANCE, the ID of this EC2 instance (i-0123456789abcdef0), of this VM of Compute Engine
# (KIND gcp : 4567890123456789012), or of this virtual machine of Azure (KIND azure : its vmId,
# d3e0e374-fa14-4b69-b0a0-47503d2444a9), "" when this server is none. KIND : the image's (IMAGE by default).
read_instance() {
    local id kind=${1:-$IMAGE}
    INSTANCE=''
    if [ "$kind" = azure ]; then
        id=$(azure_metadata compute/vmId)
        if [[ "$id" =~ ^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$ ]]; then INSTANCE=$id; fi
        return 0
    fi
    if [ "$kind" = gcp ]; then
        id=$(gce_metadata instance/id)
        if [[ "$id" =~ ^[0-9]{6,25}$ ]]; then INSTANCE=$id; fi
        return 0
    fi
    id=$(instance_metadata instance-id)
    if [[ "$id" =~ ^i-[0-9a-f]{8,32}$ ]]; then INSTANCE=$id; fi
    return 0
}

# instance_address : the public IPv4 address of this EC2 instance or VM, else its private one, else the first address
# of the server : what the first start of a server made from an image says of where it is (no service of the internet
# asked).
instance_address() {
    local found=''
    if [ -n "$INSTANCE" ] && [ "$IMAGE" = gcp ]; then
        found=$(gce_metadata instance/network-interfaces/0/access-configs/0/external-ip)
        is_ipv4 "$found" >/dev/null || found=$(gce_metadata instance/network-interfaces/0/ip)
    elif [ -n "$INSTANCE" ] && [ "$IMAGE" = azure ]; then
        found=$(azure_metadata network/interface/0/ipv4/ipAddress/0/publicIpAddress)
        is_ipv4 "$found" >/dev/null || found=$(azure_metadata network/interface/0/ipv4/ipAddress/0/privateIpAddress)
    elif [ -n "$INSTANCE" ]; then
        found=$(instance_metadata public-ipv4)
        is_ipv4 "$found" >/dev/null || found=$(instance_metadata local-ipv4)
    fi
    is_ipv4 "$found" >/dev/null || found=$(hostname -I 2>/dev/null | awk '{ print $1 }')
    printf '%s' "$found"
}

# on_image_instance : the first start of a server made from an image, on the EC2 instance or VM the image was made on
# (one rebooted before its image was made) : nothing is done or written there. Reads INSTANCE for the first start.
on_image_instance() {
    [ "${AM_FIRST_BOOT:-}" = yes ] && [ "$(state_of state)" = image ] || return 1
    local kind
    kind=$(state_of image)
    read_instance "${kind:-aws}"
    local built
    built=$(state_of built_on)
    [ -n "$built" ] && [ "$INSTANCE" = "$built" ] || return 1
    info "This is the instance the image was made on ($INSTANCE) : API Maker installs itself at the first start of each server made from the image, not here."
    return 0
}

# The default users of a server made from an image, which API Maker creates at its first start
# (am__importDefaultUsers) : the root user (root@root.com) and the first administrator (admin@admin.com), with a first
# password of this server alone : on AWS, the ID of its EC2 instance, which the person who launched it reads in the
# console of EC2 ; on Google Cloud, the password its deployment wrote in the metadata of its VM (Google Cloud
# Marketplace shows it to the person who deployed it), else the ID of the VM ; on Azure, the ID of its virtual machine
# (vmId : the JSON view of the virtual machine in the Azure portal, or az vm show) (elsewhere, a random one). It works once :
# API Maker asks each of them for a password of their own at their first sign in (mustChangePassword), and refuses them
# anything else until then. A first start done again keeps the password it gave them.
write_default_users() {
    FIRST_PASSWORD=$(try jq -r '.[0].password // empty' "$DEFAULT_USERS_FILE")
    if [ -z "$FIRST_PASSWORD" ]; then FIRST_PASSWORD=$(deployment_password); fi
    if [ -z "$FIRST_PASSWORD" ]; then FIRST_PASSWORD=${INSTANCE:-$(random_text 20)}; fi
    (
        umask 077
        jq -n --arg password "$FIRST_PASSWORD" '[
            {email: "root@root.com", name: "Root", password: $password, userType: "ROOT", apiPath: "root", active: true,
             mustChangePassword: true},
            {email: "admin@admin.com", name: "Admin", password: $password, userType: "ADMIN", apiPath: "admin", active: true,
             mustChangePassword: true}
        ]' >"$DEFAULT_USERS_FILE.new"
    )
    chmod 600 "$DEFAULT_USERS_FILE.new"
    mv -f "$DEFAULT_USERS_FILE.new" "$DEFAULT_USERS_FILE"
    ok "Default users : root@root.com and admin@admin.com, their first password $(first_password_words), changed at their first sign in"
}
# deployment_password : the password the deployment of Google Cloud Marketplace wrote in the metadata of this VM (the
# key PASSWORD_METADATA) : "" elsewhere, or when it wrote none.
deployment_password() {
    [ "$IMAGE" = gcp ] && [ -n "$INSTANCE" ] && [ -n "$PASSWORD_METADATA" ] || return 0
    local found
    found=$(gce_metadata "instance/attributes/$PASSWORD_METADATA")
    if [[ "$found" =~ ^[[:graph:]]{8,128}$ ]]; then printf '%s' "$found"; fi
    return 0
}
# first_password_from_deployment : the first password of the default users is the one of the deployment of the VM.
first_password_from_deployment() {
    [ "$IMAGE" = gcp ] && [ -n "$FIRST_PASSWORD" ] && [ "$FIRST_PASSWORD" = "$(deployment_password)" ]
}
# first_password_words : what the first password of the default users is, without saying a random one.
first_password_words() {
    if [ -n "$INSTANCE" ] && [ "$FIRST_PASSWORD" = "$INSTANCE" ]; then
        printf 'the ID of this %s (%s)' "$(instance_words)" "$INSTANCE"
    elif first_password_from_deployment; then
        printf 'the password of the deployment of this VM (its metadata %s)' "$PASSWORD_METADATA"
    else
        printf 'in %s' "$FIRST_SIGN_IN_FILE"
    fi
}

# How to sign in the first time, for root on this server ($FIRST_SIGN_IN_FILE).
write_first_sign_in() {
    local which='' panel
    if [ -n "$INSTANCE" ] && [ "$FIRST_PASSWORD" = "$INSTANCE" ]; then which=" (the ID of this $(instance_words))"; fi
    if first_password_from_deployment; then which=" (the password of the deployment of this VM : its metadata $PASSWORD_METADATA)"; fi
    panel=$(shown "$PANEL_URL")
    (
        umask 077
        cat >"$FIRST_SIGN_IN_FILE" <<EOF
# Written by the API Maker installer at the first start of this server.
The admin panel : $panel (the address of this server, or its domain once it has one)
Sign in as root@root.com (the root user : the installation) or admin@admin.com (the first administrator : the APIs).
Their first password : $FIRST_PASSWORD$which
It works once : at the first sign in, the admin panel asks each of them for a password of their own.
EOF
    )
    chmod 600 "$FIRST_SIGN_IN_FILE"
}

# The first start of a server made from an image : the version in the image is the one that starts.
first_boot_release() {
    local version staged
    version=$(state_of version)
    staged=$(readlink -f "$CURRENT" 2>/dev/null || true)
    if [ -z "$version" ] || [ ! -f "$staged/api_maker_be" ]; then
        fail "The image has no API Maker ready to start ($CURRENT) : make the image again."
    fi
    printf '%s' "$version" >"$RUN_DIR/release.version"
    printf '%s' "$staged" >"$RUN_DIR/release.staged"
}

# The settings each server made from the image is installed with at its first start : the ones of this run, with the
# language and the time zone of its shell (they go with API Maker), and the installer itself.
write_image_settings() {
    local name installer
    mkdir -p "$IMAGE_DIR"
    chmod 700 "$IMAGE_DIR"
    {
        echo "# Written by the API Maker installer (AM_IMAGE=$IMAGE) : the settings of the first start of each server made from the image."
        printf '%s\n' "AM_PROXY=$PROXY" "AM_API_PORT=$API_PORT" "AM_PANEL_PORT=$PANEL_PORT" "AM_REDIS_PORT=$REDIS_PORT" \
            "AM_SERVER_NAME=$SERVER_NAME" "AM_ORACLE_CLIENT=$ORACLE" "AM_FIREWALL=$FIREWALL"
        if [ -n "${AM_SWAP_MB:-}" ]; then echo "AM_SWAP_MB=$AM_SWAP_MB"; fi
        if [ "$IMAGE" = gcp ]; then echo "AM_PASSWORD_METADATA=$PASSWORD_METADATA"; fi
        for name in LANG LANGUAGE LC_ALL LC_CTYPE LC_NUMERIC LC_TIME LC_COLLATE LC_MONETARY LC_MESSAGES TZ; do
            if [ -n "${!name:-}" ]; then printf '%s="%s"\n' "$name" "${!name//\"/}"; fi
        done
    } >"$IMAGE_DIR/settings.env"
    chmod 600 "$IMAGE_DIR/settings.env"
    installer=$(readlink -f "$(installer_file)")
    if [ "$installer" != "$(readlink -f "$IMAGE_DIR/install.sh" 2>/dev/null || true)" ]; then
        install -m 700 "$installer" "$IMAGE_DIR/install.sh"
    fi
}

# The service that runs the installer at the first start of each server made from the image : it makes what is of that
# server alone, then starts API Maker. It runs while the state of the image says so : never again once API Maker is
# installed. A first start that failed is tried again (five times, 30 seconds apart), and at the next boot.
write_first_boot_service() {
    cat >"$SYSTEMD_DIR/$FIRST_BOOT_SERVICE.service" <<EOF
# Written by the API Maker installer (AM_IMAGE=$IMAGE) : the first start of a server made from the image. It makes
# what is of this server alone (the secrets of API Maker, the password of Redis, the first password of the default
# users, the swap and the settings of the kernel), then starts API Maker : once, while $STATE_FILE says state=image.
# Its output : journalctl -u $FIRST_BOOT_SERVICE (and the console of the server) ; the logs : $LOGS/install/.

[Unit]
Description=API Maker : the first start of this server
Wants=network-online.target docker.service
After=network-online.target docker.service cloud-init.service
StartLimitIntervalSec=1h
StartLimitBurst=5

[Service]
Type=oneshot
RemainAfterExit=yes
Environment=$(systemd_word "HOME=$HOME_DIR") AM_FIRST_BOOT=yes
EnvironmentFile=$(systemd_word "$IMAGE_DIR/settings.env")
ExecCondition=/bin/grep -qx state=image $(systemd_word "$STATE_FILE")
ExecStart=/bin/bash $(systemd_word "$IMAGE_DIR/install.sh")
Restart=on-failure
RestartSec=30s
TimeoutStartSec=20min
StandardOutput=journal+console
StandardError=journal+console

[Install]
WantedBy=multi-user.target
EOF
    systemctl daemon-reload
    systemctl enable --quiet "$FIRST_BOOT_SERVICE.service"
    ok "systemd : $FIRST_BOOT_SERVICE.service, the first start of each server made from the image"
}

# The image : API Maker ready to start, with nothing of one server. Each server made from it runs the installer once,
# at its first start ($FIRST_BOOT_SERVICE.service) : what is its own is made there, then API Maker starts. API Maker
# never starts here : its first start writes its data, the start of its trial and its default users.
make_image() {
    RELEASE_VERSION=$(cat "$RUN_DIR/release.version")
    STAGED=$(cat "$RUN_DIR/release.staged")
    section "The image : API Maker $RELEASE_VERSION"
    mkdir -p "$DATA_DIR"
    chmod 700 "$DATA_DIR"
    switch_to "$STAGED"
    (umask 077 && printf '%s\n' "$(image_license_key)" >"$APP_ROOT/license.txt")
    chmod 600 "$APP_ROOT/license.txt"
    if [ "$IMAGE" = gcp ]; then
        ok "License file written : $APP_ROOT/license.txt (Google Cloud Marketplace : API Maker checks the identity of each VM, which Google signs, and the license of its image)"
    elif [ "$IMAGE" = azure ]; then
        ok "License file written : $APP_ROOT/license.txt (Microsoft Marketplace : API Maker checks the attested document of each virtual machine, which Microsoft signs, and its plan)"
    else
        ok "License file written : $APP_ROOT/license.txt (AWS Marketplace : API Maker asks AWS License Manager, with the IAM role of each instance)"
    fi
    write_image_settings
    write_first_boot_service
    prune_releases
    work_out_urls
    read_instance
    BUILT_ON=$INSTANCE
    set_state image "$RELEASE_VERSION"
    ok "API Maker $RELEASE_VERSION is ready in $CURRENT : not started, no secret and no password made"
}

# What is of this server alone leaves it before its image is made (the policies of AWS Marketplace for an AMI, and of
# Google Cloud Marketplace for an image) : the keys that sign in to it over SSH and its SSH host keys (cloud-init gives
# each server made from the image keys of its own, and the key of the person who launched it), what cloud-init knew of
# it, its machine ID (systemd makes one for each server), the history of its shells, its logs, the packages apt
# downloaded ; on Google Cloud, the homes of the users the guest agent of Google made ; on Azure, what the Azure Linux
# Agent knew of it, with the user it was set up with (waagent -deprovision+user, as Microsoft asks before an image).
# SSH takes no password and root has none : so are the cloud images of Ubuntu, checked here. (The logs of the installer
# leave last : forget_runs.)
seal_image() {
    section "The image : what is of this server leaves it"
    local file keys=0
    seal_ssh_passwords
    seal_root_password
    if [ "$IMAGE" = gcp ]; then seal_google_users; fi
    for file in "$HOME_DIR/.ssh/authorized_keys" "$HOMES"/*/.ssh/authorized_keys; do
        if [ -f "$file" ]; then rm -f "$file"; keys=$((keys + 1)); fi
    done
    ok "SSH : the keys that signed in to this server removed ($keys file(s)) : each server made from the image gets the key of the person who launched it"
    if command -v cloud-init >/dev/null 2>&1; then
        rm -f "$SSH_DIR"/ssh_host_*
        if cloud-init clean --logs >/dev/null 2>&1; then
            ok "cloud-init : what it knew of this server and its logs removed, with the SSH host keys : it sets each server made from the image up as a new one"
        else
            warn "cloud-init clean failed : each server made from the image may keep what cloud-init knew of this one."
        fi
    else
        warn "No cloud-init : the SSH host keys of this server stay in the image (each server made from it has the same ones)."
    fi
    : >"$MACHINE_ID"
    if [ -f "$DBUS_MACHINE_ID" ] && [ ! -L "$DBUS_MACHINE_ID" ]; then rm -f "$DBUS_MACHINE_ID"; fi
    ok "The machine ID emptied : systemd makes one for each server made from the image"
    for file in .bash_history .lesshst .viminfo .python_history .wget-hsts .mysql_history .psql_history; do
        rm -f "$HOME_DIR/$file" "$HOMES"/*/"$file"
    done
    ok "The histories of the shells removed"
    if [ "$IMAGE" = azure ]; then seal_azure_agent; fi
    apt-get clean >/dev/null 2>&1 || true
    seal_logs
    ok "The logs removed : of the system ($VAR_LOG, the journal of every start of this server) and of the installer, its own at its end ; the packages apt downloaded too"
    ok "Until the image is made, nothing more is written in the logs on disk : rsyslog stopped, the journal in memory (each server made from the image writes its own again)"
}

# The logs of the system leave the image, and what the system says until the image is made stays out of it (the end of
# the SSH session, the shutdown) : rsyslog stops, and the journal goes to memory (journalctl --relinquish-var : /run,
# until the next start, where each server made from the image writes its journal on disk again, in the folder of its
# own machine ID). Then every folder of the journal on disk leaves : the machine ID of this server is emptied already,
# so journalctl --vacuum would not even find this server's (and keeps the files it has just rotated). The folder of
# the journal stays : while it is there, the journal of each server is kept on disk. Then the files of $VAR_LOG are
# emptied, the rotated ones removed.
seal_logs() {
    systemctl stop syslog.socket rsyslog.service >/dev/null 2>&1 || true
    journalctl --relinquish-var >/dev/null 2>&1 || true
    if [ -d "$VAR_LOG/journal" ]; then find "$VAR_LOG/journal" -mindepth 1 -maxdepth 1 -exec rm -rf {} + 2>/dev/null || true; fi
    { find "$VAR_LOG" -path "$VAR_LOG/journal" -prune -o -type f \( -name '*.gz' -o -name '*.[0-9]' -o -name '*.old' \) -print0 2>/dev/null | xargs -0r rm -f; } || true
    { find "$VAR_LOG" -path "$VAR_LOG/journal" -prune -o -type f -print0 2>/dev/null | xargs -0r truncate -s 0; } || true
}

# The guest agent of Google writes the SSH keys of the metadata of the VM into the homes of their users, and makes those
# users (group google-sudoers) : it is stopped while the image is made (each VM made from the image runs it, with the
# keys of the person who deploys it), and the homes of the users it made (the person who built the image) leave the
# image : Google asks for an image without the folders of other users.
seal_google_users() {
    local users name gone=0 stopped=no
    if systemctl stop google-guest-agent >/dev/null 2>&1; then stopped=yes; fi
    systemctl stop google-guest-agent-manager >/dev/null 2>&1 || true
    if [ "$stopped" = yes ]; then
        ok "The guest agent of Google stopped while the image is made : it would write the SSH keys of the metadata again (each VM made from the image runs it)"
    fi
    users=$(getent group google-sudoers 2>/dev/null | cut -d: -f4 || true)
    for name in ${users//,/ }; do
        [[ "$name" =~ ^[a-z_][a-z0-9_.-]{0,31}$ ]] || continue
        if [ -d "$HOMES/$name" ] && [ ! -L "$HOMES/$name" ]; then
            rm -rf "${HOMES:?}/$name"
            gone=$((gone + 1))
        fi
    done
    ok "The homes of the users the guest agent of Google made removed ($gone) : each VM made from the image gets the users of its own keys"
}

# The Azure Linux Agent forgets this virtual machine, and the user it was set up with leaves (waagent -force
# -deprovision+user : what Microsoft asks before the image of a Linux virtual machine is captured). The SSH session of
# that user goes on until it ends : it does not sign in again. Without the agent it is said what to run.
seal_azure_agent() {
    if ! command -v waagent >/dev/null 2>&1; then
        warn "No Azure Linux Agent (waagent) : run sudo waagent -force -deprovision+user before the image is captured."
        return 0
    fi
    if waagent -force -deprovision+user >/dev/null 2>&1; then
        ok "Azure Linux Agent : this virtual machine deprovisioned (waagent -force -deprovision+user) : each virtual machine made from the image is set up as a new one, with the user and key of the person who deploys it"
    else
        warn "waagent -force -deprovision+user failed : run it again before the image is captured."
    fi
}

# The logs of the installer leave the image too, this run's last (what it said is on the screen).
forget_runs() {
    rm -rf "$LOGS/install"
    RUN_DIR='' INSTALL_LOG=/dev/null
}

# SSH takes no password (PasswordAuthentication no : the cloud images of Ubuntu say so). Otherwise a file of
# sshd_config.d says it for the image ; a choice of the person who launches a server, which cloud-init writes in a file
# read before this one (50-cloud-init.conf), stays theirs. (Checked while the host keys are there : sshd -T needs them.)
seal_ssh_passwords() {
    command -v sshd >/dev/null 2>&1 || return 0
    local said
    said=$(sshd -T 2>/dev/null || true)
    if grep -qix 'passwordauthentication no' <<<"$said"; then
        ok "SSH : no password signs in (PasswordAuthentication no)"
        return 0
    fi
    mkdir -p "$SSH_DIR/sshd_config.d"
    printf '%s\n' "# Written by the API Maker installer (AM_IMAGE) : SSH signs in with keys only ($(image_market))." \
        'PasswordAuthentication no' 'KbdInteractiveAuthentication no' >"$SSH_DIR/sshd_config.d/60-api-maker-image.conf"
    ok "SSH : passwords refused ($SSH_DIR/sshd_config.d/60-api-maker-image.conf)"
}

# root signs in with no password : its password is locked (so it is on the cloud images of Ubuntu).
seal_root_password() {
    local said
    said=$(passwd -S root 2>/dev/null || true)
    case "$(awk '{ print $2; exit }' <<<"$said")" in
        L | LK) ok "root : no password (locked)" ;;
        *)
            if passwd -l root >/dev/null 2>&1; then ok "root : its password locked"; else warn "root : its password could not be locked (passwd -l root)."; fi
            ;;
    esac
}

# What the image holds, and what to do next.
print_image_summary() {
    local started=$1 panel
    panel=${PANEL_URL//__ip_address__/<the address of each server>}
    section "The image (AM_IMAGE=$IMAGE)"
    printf '  %-24s %s\n' "API Maker" "$RELEASE_VERSION, not started : its data and its trial begin at the first start of each server"
    if [ "$IMAGE" = gcp ]; then
        printf '  %-24s %s\n' "License" "$APP_ROOT/license.txt : Google Cloud Marketplace (the identity of each VM : the license of its image)" \
            "First start" "$FIRST_BOOT_SERVICE.service : secrets, passwords, swap and kernel of each server, then API Maker" \
            "Admin panel" "$panel" \
            "Default users" "root@root.com and admin@admin.com : their first password is the password the deployment" \
            "" "writes in the metadata $PASSWORD_METADATA of each VM (else the ID of the VM), asked to be changed at the" \
            "" "first sign in"
    elif [ "$IMAGE" = azure ]; then
        printf '  %-24s %s\n' "License" "$APP_ROOT/license.txt : Microsoft Marketplace (the attested document of each virtual machine : its plan)" \
            "First start" "$FIRST_BOOT_SERVICE.service : secrets, passwords, swap and kernel of each server, then API Maker" \
            "Admin panel" "$panel" \
            "Default users" "root@root.com and admin@admin.com : their first password is the ID of the virtual machine" \
            "" "(vmId) of each server, asked to be changed at the first sign in"
    else
        printf '  %-24s %s\n' "License" "$APP_ROOT/license.txt : AWS Marketplace (the IAM role of each instance : AWS License Manager)" \
            "First start" "$FIRST_BOOT_SERVICE.service : secrets, passwords, swap and kernel of each server, then API Maker" \
            "Admin panel" "$panel" \
            "Default users" "root@root.com and admin@admin.com : their first password is the ID of the EC2 instance of" \
            "" "each server, asked to be changed at the first sign in"
    fi
    if [ -s "$RUN_DIR/warnings" ]; then
        section "Warnings"
        sed "s/^/  ${C_YELLOW}⚠️   /; s/\$/${C_OFF}/" "$RUN_DIR/warnings"
    fi
    section "Next"
    note "End your SSH session without writing its history : unset HISTFILE; exit"
    if [ "$IMAGE" = gcp ]; then
        note "Then stop this VM and make the image of its boot disk, with the VM license of the listing (Producer Portal : Deployment package) :"
        note "  gcloud compute images create <name> --source-disk <its boot disk> --source-disk-zone <its zone> --licenses <the VM license>"
        note "Sign in to this VM no more : its homes and keys left it, and the guest agent of Google would write keys again."
    elif [ "$IMAGE" = azure ]; then
        note "Then deallocate and generalize this virtual machine, and capture its image into an Azure Compute Gallery (Gen 2, Trusted launch supported) :"
        note "  az vm deallocate -g <group> -n <vm> && az vm generalize -g <group> -n <vm>"
        note "  az sig image-version create -g <group> -r <gallery> -i <definition> -e <version> --virtual-machine <the ID of the vm>"
        note "Partner Center takes it from the gallery (Technical configuration of each plan : Add VM image)."
        note "Sign in to this virtual machine no more : its user and keys left it."
    else
        note "Then stop this instance and make its image (the console of EC2 : Actions, Image and templates, Create image)."
        note "A new SSH session no longer signs in here : its keys left the server."
    fi
    printf '\n🍻  The image is ready in %s seconds.\n\n' "$((SECONDS - started))"
}

# ---------------------------------------------------------------------------------------------------- the end

# columns TEXT : the columns TEXT takes in a terminal : one a character, two an emoji (a character past U+FFFF : four
# bytes in UTF-8), whatever the language of the shell. (Run in $(…) : its LC_ALL stays there.)
columns() {
    local LC_ALL=C text=$1 characters wide
    characters=${text//[$'\x80'-$'\xbf']/}
    wide=${text//[^$'\xf0'-$'\xf4']/}
    printf '%s' $((${#characters} + ${#wide}))
}

# box_line PLAIN [COLORED] : a line of the box of print_launchpad : PLAIN (COLORED : the same words with their colors),
# then spaces up to the right side (BOX_WIDTH columns of words between its sides : the box fits 80 columns).
box_line() {
    local plain=$1 colored=${2:-$1} pad
    pad=$((BOX_WIDTH - $(columns "$plain")))
    [ "$pad" -ge 0 ] || pad=0
    printf '  %s│%s  %s%*s  %s│%s\n' "$C_CYAN" "$C_OFF" "$colored" "$pad" '' "$C_CYAN" "$C_OFF"
}
# box_point TEXT : a line of the box with a check mark.
box_point() { box_line "  ✓  $1" "  ${C_GREEN}✓${C_OFF}  $1"; }

# API Maker Launchpad, in a box : the way to set up the next servers (its words are the ones of the website).
print_launchpad() {
    local border
    border=$(printf '─%.0s' $(seq 1 $((BOX_WIDTH + 4))))
    printf '\n  %s╭%s╮%s\n' "$C_CYAN" "$border" "$C_OFF"
    box_line ''
    box_line "🚀  API Maker Launchpad : your next servers, set up from your computer" \
        "🚀  ${C_BOLD}API Maker Launchpad${C_OFF} : ${C_BOLD}your next servers, set up from your computer${C_OFF}"
    box_line ''
    box_line "One free desktop app for macOS, Windows and Linux : over SSH, from"
    box_line "your computer, it installs API Maker on servers you rent anywhere,"
    box_line "and keeps them running. No agent on the servers, no command to type."
    box_line ''
    box_point "One server, or a load-balanced cluster drawn on a canvas"
    box_point "Databases alone or clustered : MongoDB replica sets, PostgreSQL"
    box_line "     and MySQL replicas, MariaDB Galera"
    box_point "Domains and HTTPS by Let's Encrypt, every change reviewed first"
    box_point "Upgrades, the health of every server, its logs and a terminal"
    box_point "Data moved between servers while it runs, every byte checked"
    box_point "API Maker on your own computer too : free, no license key to ask"
    box_line ''
    box_line "👉  Download it : $LAUNCHPAD_URL" "👉  ${C_BOLD}Download it :${C_OFF} ${C_CYAN}${C_UNDERLINE}$LAUNCHPAD_URL${C_OFF}"
    box_line "🎬  See it work : https://apimaker.dev/videos/playlists/launchpad"
    box_line ''
    printf '  %s╰%s╯%s\n' "$C_CYAN" "$border" "$C_OFF"
}

print_summary() {
    local started=$1 show bridge
    bridge=$(docker_bridge_address)
    section "API Maker, run by systemd"
    printf '  %-26s %s\n' "$SERVICE.service" "$(systemctl show -p ActiveState --value "$SERVICE") ($(systemctl show -p SubState --value "$SERVICE")), $(systemctl is-enabled "$SERVICE" 2>/dev/null || true) at boot, PID $(systemctl show -p MainPID --value "$SERVICE")"
    [ "$PROXY" = caddy ] && printf '  %-26s %s\n' "caddy.service" "$(systemctl show -p ActiveState --value caddy) ($(systemctl show -p SubState --value caddy))"
    [ "$PROXY" = builtin ] && printf '  %-26s %s\n' "built-in web server" "$(try jq -r '"revision \(.appliedRevision), ports \([.listeners[]? | .port] | join(" ")), kernel TLS " + (if .kernelTls.on then "on" else "off" end)' "$EDGE_STATUS")"

    section "Setup (saved in $ENV_FILE)"
    local data="SQLite : $DATA_DIR"
    if [ -n "$STORE_GIVEN" ]; then data=$(data_words); fi
    printf '  %-30s %s\n' "Version" "$RELEASE_VERSION" "Installation folder" "$APP_ROOT" "Program" "$(readlink -f "$CURRENT")" \
        "Config folder" "$CONFIG" "Logs folder" "$LOGS" "API Maker's data" "$data"
    if [ -n "$STORE_GIVEN$LOGS_GIVEN" ]; then printf '  %-30s %s\n' "The logs of the APIs" "$(logs_words)"; fi
    printf '  %-30s %s\n' "IP" "$SERVER_IP" \
        "Server name" "$SERVER_NAME" "API Maker port" "$API_PORT (APIs and web sockets)" "Admin panel port" "$PANEL_PORT" \
        "Redis" "$(redis_said "127.0.0.1:$REDIS_PORT${bridge:+, $bridge:$REDIS_PORT for the sandboxes} (Docker : $REDIS_CONTAINER)")"
    if [ "${#GIVEN_NAMES[@]}" -gt 0 ]; then printf '  %-30s %s\n' "Settings given" "$(given_list)"; fi
    yes_no_of show AM_SHOW_SECRETS no
    if [ "$show" = yes ]; then
        if [ "$LOCAL_REDIS" = yes ]; then printf '  %-30s %s\n' "Redis password" "$REDIS_PASSWORD"; fi
        printf '  %-30s %s\n' "passCommunication" "$PASS_COMMUNICATION" "passJWT" "$PASS_JWT" "passDBEncryptDecrypt" "$PASS_DB"
    else
        printf '  %-30s %s\n' "Passwords and secrets" "in $ENV_FILE (root only ; AM_SHOW_SECRETS=yes prints them)"
    fi
    if shares_data; then
        printf '  %-30s %s\n' "Other servers of this data" "the same secrets : give them AM_PASS_COMMUNICATION, AM_PASS_JWT and" \
            "" "AM_PASS_DB_ENCRYPT_DECRYPT of $ENV_FILE"
    fi

    section "Important URLs"
    printf '  %-30s %s\n' "Admin panel" "$(shown "$PANEL_URL")" "APIs" "$(shown "$API_URL")" "Web sockets" "$(shown "$WS_URL")"

    if [ "$FIRST_BOOT" = yes ]; then
        section "Default users (a password of their own at the first sign in)"
        printf '  %-30s %s\n' "root@root.com, admin@admin.com" "their first password : $(first_password_words)" \
            "" "it works once : the admin panel asks for a new one at the first sign in ($FIRST_SIGN_IN_FILE)"
    else
        section "Default users (change their passwords after the first sign in)"
        printf '  %-30s %s\n' "root@root.com" "R00t_123456789" "admin@admin.com" "Admin_123456789"
    fi
    printf '  %-30s %s\n' "Before you go live" "https://docs.apimaker.dev/v4/docs/security/go-live.html"

    section "Commands"
    printf '  %-12s %s\n' "[START]" "systemctl start $SERVICE" "[STOP]" "systemctl stop $SERVICE" "[RESTART]" "systemctl restart $SERVICE" \
        "[STATUS]" "systemctl status $SERVICE" "[LOGS]" "tail -f $LOG_FILE" "[UPGRADE]" "the admin panel : Deploy API Maker"
    [ "$PROXY" = builtin ] && printf '  %-12s %s\n' "[WEB]" "$CURRENT/api_maker_be edge status --envPath=$ENV_FILE  (settings : $EDGE_FILE)"
    # (a server of AWS Marketplace : no other place to get software from is named to its buyer)
    if [ -z "$IMAGE" ]; then print_launchpad; fi
    if [ -s "$RUN_DIR/warnings" ]; then
        section "Warnings"
        sed "s/^/  ${C_YELLOW}⚠️   /; s/\$/${C_OFF}/" "$RUN_DIR/warnings"
    fi
    printf '\n🍻  Installed in %s seconds. The logs of the installer : %s\n' "$((SECONDS - started))" "$RUN_DIR"
    printf '\n❤️  Thank you for using API Maker, enjoy !! ❤️\n\n'
}

main() {
    set -Eeuo pipefail
    umask 022
    trap 'on_error $LINENO' ERR
    trap on_signal INT TERM
    case "${1:-}" in
        '') ;;
        -h | --help) usage; return 0 ;;
        *) fail "The installer takes no arguments : its settings are variables of the environment (AM_…). bash install.sh --help lists them." ;;
    esac
    local started=$SECONDS
    printf '%s———— API Maker v%s installer ————%s\n' "$C_BOLD" "$AM_MAJOR" "$C_OFF"
    check_server
    if on_image_instance; then return 0; fi
    refuse_image
    open_run
    check_fresh
    resolve_settings
    print_plan
    # (the first start of a server made from an image keeps the state image until API Maker answers : a first start
    # that did not end is done again, by its service)
    if [ "$FIRST_BOOT" = no ]; then set_state installing; fi
    # A start of an earlier run that did not end : stopped, its files are replaced.
    if [ "$EARLIER_RUN" = yes ] || [ "$FIRST_BOOT" = yes ]; then systemctl stop "$SERVICE" >/dev/null 2>&1 || true; fi
    mkdir -p "$APP_ROOT/uploads" "$RELEASES" "$SERVICE_FOLDER" "$DOCKER_DATA"
    chmod 700 "$CONFIG"
    start_jobs
    await_jobs
    if making_image; then
        make_image
        seal_image
        print_image_summary "$started"
        forget_runs
        return 0
    fi
    if [ "$FIRST_BOOT" = yes ]; then first_boot_release; fi
    install_api_maker
    print_summary "$started"
}

# The functions alone when the file is sourced (the tests), the installation when it runs.
(return 0 2>/dev/null) || main "$@"
