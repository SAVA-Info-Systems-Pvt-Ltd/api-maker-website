#!/usr/bin/env bash
# An image of a server (AM_IMAGE=aws, an AMI for AWS Marketplace ; AM_IMAGE=gcp, a Compute Engine image for Google Cloud
# Marketplace ; AM_IMAGE=azure, a generalized image of an Azure virtual machine for Microsoft Marketplace), every
# program of the server a fake : the image holds API Maker ready to start and nothing of one server
# (no secret, no password, no swap, no key that signs in, no log), then the first start of each server made from it
# (its service runs the installer with AM_FIRST_BOOT=yes) makes what is its own and starts API Maker. The EC2 instance
# is a fake of its metadata service (FAKE_IMDS_ID : its ID) ; the VM of Compute Engine, of its metadata server
# (FAKE_GCE_ID : its ID, FAKE_GCE_PASSWORD : the password its deployment wrote in its metadata) ; the virtual machine
# of Azure, of its Instance Metadata Service (FAKE_AZURE_ID : its vmId).
source "$(dirname "$0")/lib.sh"

REAL_CURL=$(command -v curl)
export REAL_CURL
for program in modprobe timedatectl fallocate mkswap swapon swapoff chattr ldconfig apt-cache journalctl; do fake "$program"; done
fake systemd-detect-virt 'echo none; exit 1'
fake nproc 'echo 2'
fake ss 'exit 0'
fake ufw 'echo "Status: inactive"'
fake cloud-init 'case "$1" in clean) rm -rf "$ROOT/var/lib/cloud"; exit 0 ;; esac; echo "status: done"'
fake sysctl 'case "$1" in -n) echo "" ;; esac; exit 0'
fake df 'case "$1" in -Pk) echo "Filesystem 1024-blocks Used Available Capacity Mounted on"; echo "/dev/vda1 41943040 2097152 39845888 5% /" ;; *) echo "Filesystem 1048576-blocks Used Available Capacity Mounted on"; echo "/dev/vda1 40960 2048 38912 5% /" ;; esac'
fake dpkg 'echo arm64'
fake dpkg-query 'case "${@: -1}" in docker-ce) exit 1 ;; *) echo "install ok installed" ;; esac'
fake unzip 'while [ $# -gt 0 ]; do [ "$1" = -d ] && { mkdir -p "$2/instantclient_23_9"; touch "$2/instantclient_23_9/libclntsh.so.23.1"; }; shift; done'
fake caddy 'case "$1" in version) echo "v2.11.9 h1:x" ;; esac; exit 0'
# SSH as the cloud images of Ubuntu set it (FAKE_SSH_PASSWORDS=yes : passwords taken), root locked (FAKE_ROOT=P : not).
fake sshd 'echo "port 22"; echo "passwordauthentication ${FAKE_SSH_PASSWORDS:-no}"; echo "permitrootlogin without-password"'
fake passwd 'case "$1" in -S) echo "root ${FAKE_ROOT:-L} 2025-12-01 0 99999 7 -1" ;; esac; exit 0'
# The users the guest agent of Google made for the keys of the metadata of a VM (FAKE_GOOGLE_USERS : their names).
# The Azure Linux Agent (FAKE_NO_WAAGENT : none on the server).
fake waagent 'exit 0'
fake getent 'case "$*" in "group google-sudoers") [ -n "${FAKE_GOOGLE_USERS:-}" ] || exit 2; echo "google-sudoers:x:1001:$FAKE_GOOGLE_USERS" ;; *) exit 2 ;; esac'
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
cat >"$WORK/docker" <<'EOF'
#!/usr/bin/env bash
printf '%s\n' "docker $*" >>"$CALLS"
case "$1" in
    info | compose | rm) exit 0 ;;
    version) echo "Docker 29.10.1" ;;
    image) [ -f "$WORK/image" ] ;;
    pull) sleep 1; touch "$WORK/image" ;;
    exec) echo PONG ;;
    container) exit 1 ;;
esac
EOF
chmod 755 "$WORK/docker"
fake apt-get 'case "$*" in *" update"*) sleep 1 ;; *docker-ce*) sleep 2; cp "$WORK/docker" "$WORK/bin/docker" ;; esac; exit 0'
# The internet, the metadata service of the EC2 instance (FAKE_IMDS_ID : its ID ; none : no EC2 instance), and the
# metadata server of the VM of Compute Engine (FAKE_GCE_ID : its ID ; it answers only with Metadata-Flavor: Google), and
# the Instance Metadata Service of the virtual machine of Azure (FAKE_AZURE_ID : its vmId ; only with Metadata: true).
fake curl 'url=${@: -1}; out=""; flavor=no; azure=no; for ((i = 1; i <= $#; i++)); do [ "${!i}" = -o ] && { j=$((i + 1)); out=${!j}; }; [ "${!i}" = "Metadata-Flavor: Google" ] && flavor=yes; [ "${!i}" = "Metadata: true" ] && azure=yes; done
case "$url" in
    file://*) exec "$REAL_CURL" "$@" ;;
    http://127.0.0.1:*) [ -f "$WORK/up" ] ;;
    http://169.254.169.254/computeMetadata/v1/*)
        [ -n "${FAKE_GCE_ID:-}" ] || exit 28
        [ "$flavor" = yes ] || exit 22
        case "${url#http://169.254.169.254/computeMetadata/v1/}" in
            instance/id) echo "$FAKE_GCE_ID" ;;
            instance/network-interfaces/0/access-configs/0/external-ip) echo 203.0.113.30 ;;
            instance/network-interfaces/0/ip) echo 10.160.0.7 ;;
            instance/attributes/admin-password) [ -n "${FAKE_GCE_PASSWORD:-}" ] || exit 22; printf "%s" "$FAKE_GCE_PASSWORD" ;;
            *) exit 22 ;;
        esac ;;
    http://169.254.169.254/metadata/instance/*)
        [ -n "${FAKE_AZURE_ID:-}" ] || exit 28
        [ "$azure" = yes ] || exit 22
        case "$url" in *"api-version="*"format=text"*) ;; *) exit 22 ;; esac
        path=${url#http://169.254.169.254/metadata/instance/}
        case "${path%%\?*}" in
            compute/vmId) echo "$FAKE_AZURE_ID" ;;
            network/interface/0/ipv4/ipAddress/0/publicIpAddress) echo 203.0.113.40 ;;
            network/interface/0/ipv4/ipAddress/0/privateIpAddress) echo 10.0.0.4 ;;
            *) exit 22 ;;
        esac ;;
    http://169.254.169.254/latest/api/token) [ -n "${FAKE_IMDS_ID:-}" ] || exit 28; echo THE_TOKEN ;;
    http://169.254.169.254/latest/meta-data/instance-id) [ -n "${FAKE_IMDS_ID:-}" ] || exit 28; echo "$FAKE_IMDS_ID" ;;
    http://169.254.169.254/latest/meta-data/public-ipv4) [ -n "${FAKE_IMDS_ID:-}" ] || exit 28; echo 198.51.100.20 ;;
    http://169.254.169.254/*) exit 28 ;;
    *download.oracle.com*) sleep 1; echo zip >"$out" ;;
    *) [ -n "$out" ] && [ "$out" != /dev/null ] && echo key >"$out"; exit 0 ;;
esac'
fake_archive "$WORK/api-maker-4.5.0-linux-arm64.tar.gz" 4.5.0 arm64
PACKAGE=$WORK/api-maker-4.5.0-linux-arm64.tar.gz
BUILT=i-0123456789abcdef0

# a_build_server : a fresh server as the cloud images of Ubuntu are once they ran : a key that signs in (root, ubuntu),
# shell histories, SSH host keys, a machine ID, logs.
a_build_server() {
    fresh_root
    rm -f "$WORK/bin/docker" "$WORK/image" "$WORK/up"
    mkdir -p "$ROOT"/root/.ssh "$ROOT"/home/ubuntu/.ssh "$ROOT"/etc/ssh "$ROOT"/var/lib/dbus "$ROOT"/var/lib/cloud/instance "$ROOT"/var/log/journal/abc "$ROOT"/var/log/journal/def "$ROOT"/var/log/apt
    echo "ssh-ed25519 AAAA builder" >"$ROOT/root/.ssh/authorized_keys"
    echo "ssh-ed25519 AAAA builder" >"$ROOT/home/ubuntu/.ssh/authorized_keys"
    echo "sudo bash install.sh" >"$ROOT/home/ubuntu/.bash_history"
    echo "ls" >"$ROOT/root/.bash_history"
    for key in rsa ecdsa ed25519; do echo private >"$ROOT/etc/ssh/ssh_host_${key}_key"; echo public >"$ROOT/etc/ssh/ssh_host_${key}_key.pub"; done
    echo 0123456789abcdef0123456789abcdef >"$ROOT/etc/machine-id"
    echo "what cloud-init knew" >"$ROOT/var/lib/cloud/instance/obj.pkl"
    echo "a line of the system" >"$ROOT/var/log/syslog"
    echo "an older one" >"$ROOT/var/log/syslog.1"
    echo "older still" | gzip >"$ROOT/var/log/syslog.2.gz"
    echo "apt said" >"$ROOT/var/log/apt/history.log"
    echo "binary" >"$ROOT/var/log/journal/abc/system.journal"
    echo "binary" >"$ROOT/var/log/journal/abc/system@0123-0001.journal"
    echo "an earlier machine ID" >"$ROOT/var/log/journal/def/system.journal"
}
# first_boot [VARIABLES…] : the first start of the server, as its service runs it : the settings of the image, HOME,
# AM_FIRST_BOOT=yes, with the installer the image keeps.
first_boot() {
    local settings="$ROOT/root/config/api_maker/image/settings.env"
    (
        set -a
        # shellcheck disable=SC1090
        source "$settings"
        set +a
        export AM_FIRST_BOOT=yes INSTALLER="$ROOT/root/config/api_maker/image/install.sh"
        installer main
    )
}
setting() { sed -nE "s/^$1=\"?([^\"#]*[^\" #])\"?.*/\\1/p" "$ROOT/root/config/.env"; }
redis_password() { sed -nE 's/.*pass: *"([A-Za-z0-9_]+)".*/\1/p' "$ROOT/root/config/.env" | head -n1; }
state() { sed -n "s/^$1=//p" "$ROOT/root/config/installer.state"; }

title "Settings an image refuses"
fresh_root
out=$(AM_IMAGE=oracle installer 'resolve_settings')
has "AM_IMAGE : aws, gcp or azure only" "$out" "AM_IMAGE is aws (an image for AWS Marketplace : an AMI), gcp (an image for Google Cloud Marketplace : a Compute Engine image) or azure (an image for Microsoft Marketplace : a generalized image of an Azure virtual machine), not 'oracle'"
out=$(AM_IMAGE=aws AM_PASSWORD_METADATA=admin-password installer 'resolve_settings')
has "  the key of the password of a deployment : gcp only" "$out" "AM_PASSWORD_METADATA is for an image of Google Cloud Marketplace (AM_IMAGE=gcp)"
out=$(AM_IMAGE=gcp AM_PASSWORD_METADATA='the password' installer 'resolve_settings')
has "  a key of the metadata of a VM : letters, digits, - and _" "$out" "AM_PASSWORD_METADATA : 'the password' is no key of the metadata of a VM"
out=$(AM_IMAGE=aws AM_LICENSE_KEY=KEY_1 AM_PASS_JWT=a_secret_of_twenty_chars installer 'resolve_settings')
has "  a license key and a secret : nothing of one server" "$out" "an image holds nothing of one server, leave out AM_LICENSE_KEY, AM_PASS_JWT"
out=$(AM_IMAGE=aws AM_API_DOMAIN=api.example.com installer 'resolve_settings')
has "  a domain" "$out" "leave out AM_API_DOMAIN"
out=$(AM_IMAGE=aws AM_SSL=ip installer 'resolve_settings')
has "  HTTPS on the address" "$out" "AM_IMAGE : an image answers in HTTP on the address of each server made from it (AM_SSL=ip is of one server)"
out=$(AM_IMAGE=aws am__dataStore='mongodb://u:Mongo_Pass_123@10.0.0.20/am' am__logs__maxLogsCount=5000 installer 'resolve_settings')
has "  settings of API Maker" "$out" "AM_IMAGE : an image holds nothing of one server, leave out am__dataStore, am__logs__maxLogsCount"
hasnt "    never their values" "$out" "Mongo_Pass_123"
out=$(AM_IMAGE=aws installer 'installer_file() { printf /dev/stdin/install.sh; }; resolve_settings')
has "  the installer read from a pipe (curl … | bash) : it can not copy itself into the image" "$out" "AM_IMAGE : run the installer from a file"
out=$(AM_IMAGE=aws installer 'resolve_settings; echo "image=$IMAGE ip=[$SERVER_IP] ssl=$SSL jwt=[$PASS_JWT] db=[$PASS_DB] redis=[$REDIS_PASSWORD]"')
has "  without them : no address, HTTP, no secret made" "$out" "image=aws ip=[] ssl=no jwt=[] db=[] redis=[]"
hasnt "  no service of the internet asked for the address" "$(calls)" "ipinfo.io"

title "The image"
a_build_server
out=$(AM_IMAGE=aws AM_PACKAGE="$PACKAGE" FAKE_IMDS_ID=$BUILT installer main)
status=$?
equal "made" "$status" 0
has "  said" "$out" "🍻  The image is ready in"
equal "  the state : image, its version, the instance it was made on" "$(state state) $(state version) $(state image) $(state built_on)" "image 4.5.0 aws $BUILT"
equal "  current : the version" "$(readlink "$ROOT/root/projects/api_maker/current")" "$ROOT/root/projects/api_maker/releases/4.5.0"
equal "  license.txt : AWS Marketplace" "$(head -n1 "$ROOT/root/projects/api_maker/license.txt")" "____aws_marketplace____"
equal "    root only" "$(stat -c %a "$ROOT/root/projects/api_maker/license.txt")" 600
refute "  no settings of API Maker : no secret in the image" test -e "$ROOT/root/config/.env"
refute "  no password of Redis : no compose file" test -e "$ROOT/root/config/redis_api_maker.yml"
hasnt "    no secret anywhere in its folders (but the installer's words)" "$(grep -rl --exclude=install.sh -e passJWT -e requirepass "$ROOT/root" 2>/dev/null || true)" "/"
refute "  no default users with their password" test -e "$ROOT/root/config/default-users.json"
calls_now=$(calls)
has "  the image of Redis downloaded" "$calls_now" "docker pull -q redis:7.4-alpine"
hasnt "  Redis not started" "$calls_now" "docker compose"
hasnt "  API Maker not started (its first start writes its data, its trial, its users)" "$calls_now" "restart api_maker_be"
refute "    nor its service written" test -e "$ROOT/etc/systemd/system/api_maker_be.service"
refute "  no data of API Maker" test -n "$(ls -A "$ROOT/root/api_maker_data" 2>/dev/null)"
refute "  no swap : each server gets its own, for its cores (and the image stays small)" test -e "$ROOT/var/swap.img"
refute "  no settings of the kernel : each server gets its own, for its memory" test -e "$ROOT/etc/sysctl.d/90-api-maker.conf"
check "  the Oracle Instant Client" test -f "$ROOT/opt/oracle/instantclient/libclntsh.so.23.1"
unit="$ROOT/etc/systemd/system/api_maker_first_boot.service"
check "  the service of the first start" test -f "$unit"
has "    enabled" "$calls_now" "systemctl enable --quiet api_maker_first_boot.service"
has "    runs while the state is image" "$(cat "$unit")" "ExecCondition=/bin/grep -qx state=image $ROOT/root/config/installer.state"
has "    runs the installer of the image" "$(cat "$unit")" "ExecStart=/bin/bash $ROOT/root/config/api_maker/image/install.sh"
has "    as its first start" "$(cat "$unit")" "Environment=HOME=$ROOT/root AM_FIRST_BOOT=yes"
has "    with the settings of the image" "$(cat "$unit")" "EnvironmentFile=$ROOT/root/config/api_maker/image/settings.env"
hasnt "    not ordered before API Maker (it starts it : systemctl would wait for itself)" "$(cat "$unit")" "Before=api_maker_be"
check "  the installer, in the image" cmp -s "$INSTALLER" "$ROOT/root/config/api_maker/image/install.sh"
has "  its settings" "$(cat "$ROOT/root/config/api_maker/image/settings.env")" "AM_PROXY=builtin"
has "    its ports" "$(cat "$ROOT/root/config/api_maker/image/settings.env")" "AM_API_PORT=38246"
title "  What was of the server it was made on"
refute "  the keys that signed in : root" test -e "$ROOT/root/.ssh/authorized_keys"
refute "    and ubuntu" test -e "$ROOT/home/ubuntu/.ssh/authorized_keys"
refute "  the SSH host keys" test -n "$(ls "$ROOT"/etc/ssh/ssh_host_* 2>/dev/null)"
has "  what cloud-init knew of it" "$calls_now" "cloud-init clean --logs"
refute "    gone" test -e "$ROOT/var/lib/cloud/instance/obj.pkl"
equal "  the machine ID : empty" "$(stat -c %s "$ROOT/etc/machine-id")" 0
refute "  the shell histories : ubuntu" test -e "$ROOT/home/ubuntu/.bash_history"
refute "    root" test -e "$ROOT/root/.bash_history"
equal "  the logs : empty" "$(stat -c %s "$ROOT/var/log/syslog") $(stat -c %s "$ROOT/var/log/apt/history.log")" "0 0"
refute "    the rotated ones gone" test -e "$ROOT/var/log/syslog.1" -o -e "$ROOT/var/log/syslog.2.gz"
equal "  the journal on disk : no folder left, of this machine ID or an earlier one" "$(ls -A "$ROOT/var/log/journal" | wc -l)" 0
check "    its folder stays (the journal of each server made from the image is kept on disk)" test -d "$ROOT/var/log/journal"
has "    the journal in memory until the image is made : the end of the SSH session and the shutdown stay out of it" "$calls_now" "journalctl --relinquish-var"
hasnt "    no vacuum of journalctl : the machine ID is emptied, it would find nothing of this server" "$calls_now" "journalctl --vacuum"
has "  rsyslog stopped : nothing more in the files of /var/log" "$calls_now" "systemctl stop syslog.socket rsyslog.service"
has "    said" "$out" "Until the image is made, nothing more is written in the logs on disk"
refute "    the logs of the installer gone too" test -e "$ROOT/root/logs/install"
has "  SSH takes no password : said, nothing written" "$out" "SSH : no password signs in (PasswordAuthentication no)"
refute "    no file" test -e "$ROOT/etc/ssh/sshd_config.d/60-api-maker-image.conf"
has "  root has no password : said" "$out" "root : no password (locked)"
hasnt "    nothing locked" "$calls_now" "passwd -l"
has "  what to do next" "$out" "Then stop this instance and make its image"
hasnt "no password of a user printed" "$out" "R00t_123456789"
hasnt "no Launchpad : a server of AWS Marketplace names no other place to get software" "$out" "Download it"

title "The image of a version without the license of AWS Marketplace, or the first password"
a_build_server
FAKE_NOT_FOR_AWS=1 fake_archive "$WORK/api-maker-4.5.0-old.tar.gz" 4.5.0 arm64
out=$(AM_IMAGE=aws AM_PACKAGE="$WORK/api-maker-4.5.0-old.tar.gz" FAKE_IMDS_ID=$BUILT installer main)
equal "refused" "$?" 1
has "  says why" "$out" "API Maker 4.5.0 has no license of AWS Marketplace (AWS License Manager) : an image needs a newer version (AM_VERSION)."
refute "  no image" grep -qx state=image "$ROOT/root/config/installer.state"
check "  the keys that sign in stay (nothing was sealed)" test -f "$ROOT/home/ubuntu/.ssh/authorized_keys"

title "The image on a server whose SSH takes passwords, root with a password"
a_build_server
out=$(AM_IMAGE=aws AM_PACKAGE="$PACKAGE" FAKE_IMDS_ID=$BUILT FAKE_SSH_PASSWORDS=yes FAKE_ROOT=P installer main)
equal "made" "$?" 0
has "  SSH : passwords refused" "$(cat "$ROOT/etc/ssh/sshd_config.d/60-api-maker-image.conf" 2>/dev/null)" "PasswordAuthentication no"
has "  root : its password locked" "$(calls)" "passwd -l root"

title "The image, run again"
cp -a "$ROOT" "$WORK/image-root"
out=$(AM_IMAGE=aws AM_PACKAGE="$PACKAGE" installer main)
status=$?
equal "refused" "$status" 1
has "  says what to do" "$out" "This server is an image of API Maker 4.5.0"
out=$(AM_PACKAGE="$PACKAGE" AM_IP=203.0.113.7 installer main)
equal "  an installation on it : refused too" "$?" 1
refute "  not even a log written into the image" test -e "$ROOT/root/logs/install"

title "A reboot of the instance the image was made on (before its image)"
forget_calls
out=$(FAKE_IMDS_ID=$BUILT first_boot)
status=$?
equal "nothing done" "$status" 0
has "  said" "$out" "This is the instance the image was made on ($BUILT)"
refute "  nothing written : no settings" test -e "$ROOT/root/config/.env"
refute "    no log" test -e "$ROOT/root/logs/install"
equal "  the state : image" "$(state state)" image
hasnt "  nothing started" "$(calls)" "systemctl restart"

title "The first start of a server made from the image"
forget_calls
out=$(FAKE_IMDS_ID=i-0fedcba9876543210 first_boot)
status=$?
equal "installed" "$status" 0
has "  said" "$out" "🍻  Installed in"
equal "  the state : installed, of the image" "$(state state) $(state version) $(state image)" "installed 4.5.0 aws"
equal "  its secrets : passJWT, 32 characters" "$(setting am__passJWT | tr -d '\n' | wc -c)" 32
equal "    passDBEncryptDecrypt, 32" "$(setting am__passDBEncryptDecrypt | tr -d '\n' | wc -c)" 32
equal "    passCommunication, 20" "$(setting am__passCommunication | tr -d '\n' | wc -c)" 20
equal "    the password of Redis, 20" "$(redis_password | tr -d '\n' | wc -c)" 20
has "    Redis started with it" "$(cat "$ROOT/root/config/redis_api_maker.yml")" "--requirepass $(redis_password)"
equal "  the address its browsers use, whatever it is" "$(setting BE_HOST_PORT)" "http://__ip_address__:8080"
equal "  its default users, from a file of this server" "$(setting am__importDefaultUsers)" "$ROOT/root/config/default-users.json"
users=$(cat "$ROOT/root/config/default-users.json")
equal "    root and admin" "$(jq -r '[.[].email] | join(" ")' <<<"$users")" "root@root.com admin@admin.com"
equal "    their first password : the ID of the instance" "$(jq -r '[.[].password] | unique | join(" ")' <<<"$users")" i-0fedcba9876543210
equal "    to be changed at the first sign in" "$(jq -r '[.[].mustChangePassword] | unique | join(" ")' <<<"$users")" true
equal "    root only" "$(stat -c %a "$ROOT/root/config/default-users.json")" 600
has "  how to sign in the first time" "$(cat "$ROOT/root/config/first-sign-in.txt")" "Their first password : i-0fedcba9876543210 (the ID of this EC2 instance)"
equal "    root only" "$(stat -c %a "$ROOT/root/config/first-sign-in.txt")" 600
check "  its swap" grep -q "$ROOT/var/swap.img none swap sw 0 0" "$ROOT/etc/fstab"
check "  the settings of its kernel" test -f "$ROOT/etc/sysctl.d/90-api-maker.conf"
check "  the service of API Maker" test -f "$ROOT/etc/systemd/system/api_maker_be.service"
calls_now=$(calls)
has "    enabled" "$calls_now" "systemctl enable --quiet api_maker_be"
has "    started" "$calls_now" "systemctl restart api_maker_be"
has "  the service of the first start disabled" "$calls_now" "systemctl disable --quiet api_maker_first_boot.service"
has "  Redis started" "$calls_now" "docker compose --project-name api_maker -f $ROOT/root/config/redis_api_maker.yml up -d"
hasnt "    its image not downloaded again" "$calls_now" "docker pull"
hasnt "  nothing downloaded : no apt" "$calls_now" "apt-get"
hasnt "    no release, no Oracle client" "$calls_now" "registry.npmjs.org"
hasnt "  no service of the internet asked for the address" "$calls_now" "ipinfo.io"
has "  the address said : the public one of the instance" "$out" "http://198.51.100.20"
hasnt "    never the words of the settings" "$out" "__ip_address__"
has "  the first password said : the ID of the instance" "$out" "their first password : the ID of this EC2 instance (i-0fedcba9876543210)"
hasnt "  no fixed password" "$out" "R00t_123456789"
hasnt "  no Launchpad" "$out" "Download it"
hasnt "  no secret printed" "$out" "$(setting am__passDBEncryptDecrypt)"
first_jwt=$(setting am__passJWT)
first_redis=$(redis_password)

title "A second server made from the same image"
rm -rf "$ROOT" && cp -a "$WORK/image-root" "$ROOT"
rm -f "$WORK/up"
out=$(FAKE_IMDS_ID=i-0aaaabbbbccccdddd first_boot)
equal "installed" "$?" 0
refute "  secrets of its own" test "$(setting am__passJWT)" = "$first_jwt"
refute "  a password of Redis of its own" test "$(redis_password)" = "$first_redis"
equal "  a first password of its own" "$(jq -r '.[0].password' "$ROOT/root/config/default-users.json")" i-0aaaabbbbccccdddd

title "A first start that did not end, then again"
rm -rf "$ROOT" && cp -a "$WORK/image-root" "$ROOT"
rm -f "$WORK/up"
out=$(FAKE_DOES_NOT_ANSWER=1 FAKE_IMDS_ID=i-0123412341234abcd first_boot)
status=$?
equal "stops" "$status" 1
has "  says so" "$out" "API Maker 4.5.0 did not start"
equal "  the state : image still (its service runs it again)" "$(state state)" image
first_db=$(setting am__passDBEncryptDecrypt)
first_redis=$(redis_password)
out=$(FAKE_IMDS_ID=i-0123412341234abcd first_boot)
status=$?
equal "again : installed" "$status" 0
equal "  the secrets of the start that failed stay (API Maker may have written data with them)" "$(setting am__passDBEncryptDecrypt)" "$first_db"
equal "  the password of Redis too" "$(redis_password)" "$first_redis"

title "The first start of a server that is no EC2 instance"
rm -rf "$ROOT" && cp -a "$WORK/image-root" "$ROOT"
rm -f "$WORK/up"
out=$(first_boot)
status=$?
equal "installed" "$status" 0
password=$(jq -r '.[0].password' "$ROOT/root/config/default-users.json")
equal "  a random first password" "$(printf '%s' "$password" | tr -d 'A-Za-z0-9_' | wc -c) $(printf '%s' "$password" | wc -c)" "0 20"
has "  in the file of the first sign in" "$(cat "$ROOT/root/config/first-sign-in.txt")" "Their first password : $password"
has "  said where it is" "$out" "their first password : in $ROOT/root/config/first-sign-in.txt"
hasnt "  not printed" "$out" "$password"

title "An image for Google Cloud Marketplace (AM_IMAGE=gcp)"
GCE_BUILT=4567890123456789012
out=$(AM_IMAGE=gcp installer 'resolve_settings; echo "image=$IMAGE ip=[$SERVER_IP] jwt=[$PASS_JWT] metadata=$PASSWORD_METADATA"')
has "  its settings : no address, no secret, the password of the deployment in admin-password" "$out" "image=gcp ip=[] jwt=[] metadata=admin-password"
out=$(AM_IMAGE=gcp AM_PASSWORD_METADATA=api-maker-password installer 'resolve_settings; echo "metadata=$PASSWORD_METADATA"')
has "  another key of the metadata" "$out" "metadata=api-maker-password"
a_build_server
mkdir -p "$ROOT/home/builder/.ssh"
echo "ssh-ed25519 AAAA builder" >"$ROOT/home/builder/.ssh/authorized_keys"
echo "the installer" >"$ROOT/home/builder/install.sh"
forget_calls
out=$(AM_IMAGE=gcp AM_PACKAGE="$PACKAGE" FAKE_GCE_ID=$GCE_BUILT FAKE_GOOGLE_USERS=builder installer main)
status=$?
equal "made" "$status" 0
has "  said" "$out" "🍻  The image is ready in"
equal "  the state : image, its version, of Google Cloud, the VM it was made on" "$(state state) $(state version) $(state image) $(state built_on)" "image 4.5.0 gcp $GCE_BUILT"
equal "  license.txt : Google Cloud Marketplace" "$(head -n1 "$ROOT/root/projects/api_maker/license.txt")" "____gcp_marketplace____"
equal "    root only" "$(stat -c %a "$ROOT/root/projects/api_maker/license.txt")" 600
has "  the settings of the first start : the key of the password of the deployment" "$(cat "$ROOT/root/config/api_maker/image/settings.env")" "AM_PASSWORD_METADATA=admin-password"
refute "  no settings of API Maker : no secret in the image" test -e "$ROOT/root/config/.env"
refute "  no default users with their password" test -e "$ROOT/root/config/default-users.json"
calls_now=$(calls)
hasnt "  API Maker not started" "$calls_now" "restart api_maker_be"
has "  the guest agent of Google stopped while the image is made" "$calls_now" "systemctl stop google-guest-agent"
hasnt "    not disabled : each VM made from the image runs it" "$calls_now" "disable --quiet google-guest-agent"
refute "  the home of the user the guest agent made for the builder : gone" test -e "$ROOT/home/builder"
check "  the home of another user stays" test -d "$ROOT/home/ubuntu"
refute "    its keys gone" test -e "$ROOT/home/ubuntu/.ssh/authorized_keys"
refute "  the keys of root gone" test -e "$ROOT/root/.ssh/authorized_keys"
refute "  the SSH host keys gone" test -n "$(ls "$ROOT"/etc/ssh/ssh_host_* 2>/dev/null)"
equal "  the machine ID : empty" "$(stat -c %s "$ROOT/etc/machine-id")" 0
has "  the plan : Google Cloud Marketplace" "$out" "for Google Cloud Marketplace (AM_IMAGE=gcp)"
has "  what to do next : the image of the boot disk, with the VM license" "$out" "gcloud compute images create <name> --source-disk <its boot disk> --source-disk-zone <its zone> --licenses <the VM license>"
hasnt "  no words of AWS" "$out" "EC2"
hasnt "    nor of its license" "$out" "AWS License Manager"
hasnt "  no Launchpad" "$out" "Download it"

title "A gcp image of a version without the license of Google Cloud Marketplace"
a_build_server
FAKE_NOT_FOR_GCP=1 fake_archive "$WORK/api-maker-4.5.0-not-gcp.tar.gz" 4.5.0 arm64
out=$(AM_IMAGE=gcp AM_PACKAGE="$WORK/api-maker-4.5.0-not-gcp.tar.gz" FAKE_GCE_ID=$GCE_BUILT installer main)
equal "refused" "$?" 1
has "  says why" "$out" "API Maker 4.5.0 has no license of Google Cloud Marketplace (the identity of its VM, which Google signs) : an image needs a newer version (AM_VERSION)."
refute "  no image" grep -qx state=image "$ROOT/root/config/installer.state"

title "The gcp image, again"
a_build_server
out=$(AM_IMAGE=gcp AM_PACKAGE="$PACKAGE" FAKE_GCE_ID=$GCE_BUILT installer main)
equal "made" "$?" 0
rm -rf "$WORK/gcp-image-root" && cp -a "$ROOT" "$WORK/gcp-image-root"
out=$(AM_PACKAGE="$PACKAGE" AM_IP=203.0.113.7 installer main)
equal "  an installation on it : refused" "$?" 1
has "  says what to do with a VM" "$out" "Make the image now : stop the VM, then create the image of its boot disk, with the VM license of the listing."

title "A reboot of the VM the gcp image was made on (before its image)"
forget_calls
out=$(FAKE_GCE_ID=$GCE_BUILT first_boot)
equal "nothing done" "$?" 0
has "  said" "$out" "This is the instance the image was made on ($GCE_BUILT)"
refute "  nothing written : no settings" test -e "$ROOT/root/config/.env"

title "The first start of a VM deployed from Google Cloud Marketplace"
rm -rf "$ROOT" && cp -a "$WORK/gcp-image-root" "$ROOT"
rm -f "$WORK/up"
forget_calls
out=$(FAKE_GCE_ID=1234512345123451234 FAKE_GCE_PASSWORD='Deployed_Pass_42' first_boot)
status=$?
equal "installed" "$status" 0
equal "  the state : installed, of the gcp image" "$(state state) $(state version) $(state image)" "installed 4.5.0 gcp"
equal "  its secrets : passJWT, 32 characters" "$(setting am__passJWT | tr -d '\n' | wc -c)" 32
equal "  the address its browsers use, whatever it is" "$(setting BE_HOST_PORT)" "http://__ip_address__:8080"
users=$(cat "$ROOT/root/config/default-users.json")
equal "  its default users : their first password, the one of the deployment" "$(jq -r '[.[].password] | unique | join(" ")' <<<"$users")" "Deployed_Pass_42"
equal "    to be changed at the first sign in" "$(jq -r '[.[].mustChangePassword] | unique | join(" ")' <<<"$users")" true
has "  how to sign in the first time" "$(cat "$ROOT/root/config/first-sign-in.txt")" "Their first password : Deployed_Pass_42 (the password of the deployment of this VM : its metadata admin-password)"
has "  the first password said : the one of the deployment" "$out" "their first password : the password of the deployment of this VM (its metadata admin-password)"
hasnt "    not printed" "$out" "Deployed_Pass_42"
has "  the address said : the external one of the VM" "$out" "http://203.0.113.30"
hasnt "  no service of the internet asked for the address" "$(calls)" "ipinfo.io"
hasnt "  no words of EC2" "$out" "EC2"

title "The first start of a VM of the gcp image whose deployment wrote no password"
rm -rf "$ROOT" && cp -a "$WORK/gcp-image-root" "$ROOT"
rm -f "$WORK/up"
out=$(FAKE_GCE_ID=7777777777777777777 first_boot)
equal "installed" "$?" 0
equal "  a first password of its own : the ID of the VM" "$(jq -r '.[0].password' "$ROOT/root/config/default-users.json")" 7777777777777777777
has "  said" "$out" "their first password : the ID of this VM (7777777777777777777)"

title "An image for Microsoft Marketplace (AM_IMAGE=azure)"
AZURE_BUILT=0f1e2d3c-4b5a-6978-8796-a5b4c3d2e1f0
out=$(AM_IMAGE=azure installer 'resolve_settings; echo "image=$IMAGE ip=[$SERVER_IP] jwt=[$PASS_JWT] metadata=[$PASSWORD_METADATA]"')
has "  its settings : no address, no secret, no key of metadata" "$out" "image=azure ip=[] jwt=[] metadata=[]"
out=$(AM_IMAGE=azure AM_PASSWORD_METADATA=admin-password installer 'resolve_settings')
has "  the key of the password of a deployment : gcp only" "$out" "on Azure the ID of each virtual machine"
a_build_server
mkdir -p "$ROOT/home/azureuser/.ssh"
echo "ssh-ed25519 AAAA builder" >"$ROOT/home/azureuser/.ssh/authorized_keys"
forget_calls
out=$(AM_IMAGE=azure AM_PACKAGE="$PACKAGE" FAKE_AZURE_ID=$AZURE_BUILT installer main)
status=$?
equal "made" "$status" 0
has "  said" "$out" "🍻  The image is ready in"
equal "  the state : image, its version, of Azure, the virtual machine it was made on" "$(state state) $(state version) $(state image) $(state built_on)" "image 4.5.0 azure $AZURE_BUILT"
equal "  license.txt : Microsoft Marketplace" "$(head -n1 "$ROOT/root/projects/api_maker/license.txt")" "____azure_marketplace____"
equal "    root only" "$(stat -c %a "$ROOT/root/projects/api_maker/license.txt")" 600
hasnt "  no key of the metadata in the settings of the first start" "$(cat "$ROOT/root/config/api_maker/image/settings.env")" "AM_PASSWORD_METADATA"
refute "  no settings of API Maker : no secret in the image" test -e "$ROOT/root/config/.env"
refute "  no default users with their password" test -e "$ROOT/root/config/default-users.json"
calls_now=$(calls)
hasnt "  API Maker not started" "$calls_now" "restart api_maker_be"
has "  the Azure Linux Agent deprovisions the virtual machine and its user" "$calls_now" "waagent -force -deprovision+user"
hasnt "  the guest agent of Google : not on Azure" "$calls_now" "google-guest-agent"
refute "  the keys of the user of Azure gone" test -e "$ROOT/home/azureuser/.ssh/authorized_keys"
refute "  the keys of root gone" test -e "$ROOT/root/.ssh/authorized_keys"
refute "  the SSH host keys gone" test -n "$(ls "$ROOT"/etc/ssh/ssh_host_* 2>/dev/null)"
equal "  the machine ID : empty" "$(stat -c %s "$ROOT/etc/machine-id")" 0
has "  the plan : Microsoft Marketplace" "$out" "for Microsoft Marketplace (AM_IMAGE=azure)"
has "  its license : the attested document of the virtual machine" "$out" "the attested document of the virtual machine, which Microsoft signs, names its plan"
has "  its first password : the ID of the virtual machine" "$out" "the ID of its virtual machine, vmId"
has "  what to do next : generalize and capture into a gallery" "$out" "az vm deallocate -g <group> -n <vm> && az vm generalize -g <group> -n <vm>"
has "    the image version" "$out" "az sig image-version create -g <group> -r <gallery> -i <definition> -e <version> --virtual-machine <the ID of the vm>"
hasnt "  no words of AWS" "$out" "EC2"
hasnt "  no words of Google" "$out" "gcloud"
hasnt "  no Launchpad" "$out" "Download it"

title "An azure image on a server without the Azure Linux Agent"
a_build_server
unfake waagent
out=$(AM_IMAGE=azure AM_PACKAGE="$PACKAGE" FAKE_AZURE_ID=$AZURE_BUILT installer main)
equal "made" "$?" 0
has "  says what to run" "$out" "No Azure Linux Agent (waagent) : run sudo waagent -force -deprovision+user before the image is captured."
fake waagent 'exit 0'

title "An azure image of a version without the license of Microsoft Marketplace"
a_build_server
FAKE_NOT_FOR_AZURE=1 fake_archive "$WORK/api-maker-4.5.0-not-azure.tar.gz" 4.5.0 arm64
out=$(AM_IMAGE=azure AM_PACKAGE="$WORK/api-maker-4.5.0-not-azure.tar.gz" FAKE_AZURE_ID=$AZURE_BUILT installer main)
equal "refused" "$?" 1
has "  says why" "$out" "API Maker 4.5.0 has no license of Microsoft Marketplace (the attested document of its virtual machine, which Microsoft signs) : an image needs a newer version (AM_VERSION)."
refute "  no image" grep -qx state=image "$ROOT/root/config/installer.state"

title "The azure image, again"
a_build_server
out=$(AM_IMAGE=azure AM_PACKAGE="$PACKAGE" FAKE_AZURE_ID=$AZURE_BUILT installer main)
equal "made" "$?" 0
rm -rf "$WORK/azure-image-root" && cp -a "$ROOT" "$WORK/azure-image-root"
out=$(AM_PACKAGE="$PACKAGE" AM_IP=203.0.113.7 installer main)
equal "  an installation on it : refused" "$?" 1
has "  says what to do with a virtual machine" "$out" "Make the image now : deallocate and generalize the virtual machine, then capture its image into an Azure Compute Gallery."

title "A reboot of the virtual machine the azure image was made on (before its image)"
forget_calls
out=$(FAKE_AZURE_ID=$AZURE_BUILT first_boot)
equal "nothing done" "$?" 0
has "  said" "$out" "This is the instance the image was made on ($AZURE_BUILT)"
refute "  nothing written : no settings" test -e "$ROOT/root/config/.env"

title "The first start of a virtual machine deployed from Microsoft Marketplace"
rm -rf "$ROOT" && cp -a "$WORK/azure-image-root" "$ROOT"
rm -f "$WORK/up"
forget_calls
VM_ID=d3e0e374-fa14-4b69-b0a0-47503d2444a9
out=$(FAKE_AZURE_ID=$VM_ID first_boot)
status=$?
equal "installed" "$status" 0
equal "  the state : installed, of the azure image" "$(state state) $(state version) $(state image)" "installed 4.5.0 azure"
equal "  its secrets : passJWT, 32 characters" "$(setting am__passJWT | tr -d '\n' | wc -c)" 32
equal "  the address its browsers use, whatever it is" "$(setting BE_HOST_PORT)" "http://__ip_address__:8080"
users=$(cat "$ROOT/root/config/default-users.json")
equal "  its default users : their first password, the ID of the virtual machine" "$(jq -r '[.[].password] | unique | join(" ")' <<<"$users")" "$VM_ID"
equal "    to be changed at the first sign in" "$(jq -r '[.[].mustChangePassword] | unique | join(" ")' <<<"$users")" true
has "  how to sign in the first time" "$(cat "$ROOT/root/config/first-sign-in.txt")" "Their first password : $VM_ID (the ID of this virtual machine)"
has "  the first password said : the ID of the virtual machine" "$out" "their first password : the ID of this virtual machine ($VM_ID)"
has "  the address said : the public one of the virtual machine" "$out" "http://203.0.113.40"
hasnt "  no service of the internet asked for the address" "$(calls)" "ipinfo.io"
hasnt "  no words of EC2" "$out" "EC2"

finish
