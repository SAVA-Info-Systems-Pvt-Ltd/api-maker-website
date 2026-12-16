#!/usr/bin/env bash
# Shared by the tests of the installer (tests/install/*.test.sh) : the checks, and the installer sourced in a fresh shell
# (its main does not run then) with every file of the server it writes in a folder of the test ($ROOT) and the
# programs it calls replaced by fakes ($WORK/bin, first on PATH) that write down how they were called ($WORK/calls).
# Linux, bash 4.4 or newer, jq : run.sh runs them where they are (a virtual machine of Ubuntu on macOS).

set -uo pipefail
unset "${!AM_@}" 2>/dev/null || true
INSTALLER=${INSTALLER:-$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)/public/v4/install.sh}
WORK=$(mktemp -d)
ROOT=$WORK/root
CALLS=$WORK/calls
export INSTALLER WORK ROOT CALLS
export PATH="$WORK/bin:$PATH"
trap 'rm -rf "$WORK"' EXIT
FAILED=0
PASSED=0

ok() { PASSED=$((PASSED + 1)); printf '  ✅ %s\n' "$1"; }
ko() { FAILED=$((FAILED + 1)); printf '  ❌ %s\n' "$1"; [ -n "${2:-}" ] && printf '%s\n' "$2" | sed 's/^/       /'; return 0; }
# check WHAT COMMAND… : passes when the command does.
check() { local what=$1; shift; if "$@" >/dev/null 2>&1; then ok "$what"; else ko "$what" "$("$@" 2>&1 | tail -n 8)"; fi; }
refute() { local what=$1; shift; if "$@" >/dev/null 2>&1; then ko "$what" "$("$@" 2>&1 | tail -n 8)"; else ok "$what"; fi; }
equal() { if [ "$2" = "$3" ]; then ok "$1"; else ko "$1" "got      : $2"$'\n'"expected : $3"; fi; }
has() { if [[ "$2" == *"$3"* ]]; then ok "$1"; else ko "$1" "$(printf '%s' "$2" | tail -n 12)"$'\n'"has no : $3"; fi; }
hasnt() { if [[ "$2" != *"$3"* ]]; then ok "$1"; else ko "$1" "$(printf '%s' "$2" | tail -n 12)"$'\n'"has : $3"; fi; }
title() { printf '%s\n' "$*"; }
finish() {
    echo
    echo "$(basename "$0") : $PASSED passed, $FAILED failed"
    [ "$FAILED" = 0 ]
}

# fake NAME [SCRIPT] : a program of the test. It writes down its call ("NAME arguments", a line in $CALLS), then runs
# SCRIPT (bash : $1… are its arguments) ; without SCRIPT it does nothing more and succeeds.
fake() {
    mkdir -p "$WORK/bin"
    {
        echo '#!/usr/bin/env bash'
        printf 'printf "%%s\\n" "%s $*" >>"$CALLS"\n' "$1"
        printf '%s\n' "${2:-exit 0}"
    } >"$WORK/bin/$1"
    chmod 755 "$WORK/bin/$1"
}
unfake() { rm -f "$WORK/bin/$1"; }
calls() { cat "$CALLS" 2>/dev/null || true; }
forget_calls() { : >"$CALLS"; }

# fresh_root : a server of the test, empty : Ubuntu 24.04, systemd running, 2 GB of memory, no swap, a big disk.
fresh_root() {
    rm -rf "$ROOT"
    mkdir -p "$ROOT"/{etc/systemd/system,etc/sysctl.d,etc/modules-load.d,etc/modprobe.d,etc/docker,etc/apt/sources.list.d,etc/apt/keyrings,etc/ld.so.conf.d,proc,var,opt,root,run/systemd/system,sys/module/nf_conntrack/parameters,usr/lib/aarch64-linux-gnu,lib/systemd/system}
    printf 'ID=ubuntu\nVERSION_ID="24.04"\nPRETTY_NAME="Ubuntu 24.04.3 LTS"\nVERSION_CODENAME=noble\nUBUNTU_CODENAME=noble\n' >"$ROOT/etc/os-release"
    meminfo 2048 0
    printf 'Filename\t\t\t\tType\t\tSize\t\tUsed\t\tPriority\n' >"$ROOT/proc/swaps"
    : >"$ROOT/etc/fstab"
    echo 65536 >"$ROOT/sys/module/nf_conntrack/parameters/hashsize"
    forget_calls
}
# meminfo MEMORY_MB SWAP_MB : /proc/meminfo of the test.
meminfo() { printf 'MemTotal:       %d kB\nMemFree:        %d kB\nSwapTotal:      %d kB\nSwapFree:       %d kB\n' $(($1 * 1024)) $(($1 * 512)) $(($2 * 1024)) $(($2 * 1024)) >"$ROOT/proc/meminfo"; }

# Every file of the server the installer reads or writes, in $ROOT.
cat >"$WORK/redirect.sh" <<'EOF'
set_paths "$ROOT/root"
SYSTEMD_DIR=$ROOT/etc/systemd/system
SYSCTL_FILE=$ROOT/etc/sysctl.d/90-api-maker.conf
MODULES_FILE=$ROOT/etc/modules-load.d/api-maker.conf
MODPROBE_FILE=$ROOT/etc/modprobe.d/api-maker.conf
TLS_MODULE_FILE=$ROOT/etc/modules-load.d/api-maker-tls.conf
SWAP_FILE=$ROOT/var/swap.img
FSTAB=$ROOT/etc/fstab
OS_RELEASE=$ROOT/etc/os-release
PROC=$ROOT/proc
DOCKER_DAEMON_JSON=$ROOT/etc/docker/daemon.json
DOCKER_KEYRING=$ROOT/etc/apt/keyrings/docker.asc
DOCKER_SOURCE=$ROOT/etc/apt/sources.list.d/docker.list
DOCKER_APT=$ROOT/var/cache/apt/api-maker-docker
APT_SOURCES=$ROOT/etc/apt
ORACLE_FOLDER=$ROOT/opt/oracle/instantclient
ORACLE_LDCONF=$ROOT/etc/ld.so.conf.d/oracle-instantclient.conf
CADDY_BIN=$WORK/bin/caddy
SYSTEMD_RUN=$ROOT/run/systemd/system
SYSTEMD_UNITS="$ROOT/lib/systemd/system"
SYS=$ROOT/sys
LIB=$ROOT/usr/lib
HOMES=$ROOT/home
SSH_DIR=$ROOT/etc/ssh
MACHINE_ID=$ROOT/etc/machine-id
DBUS_MACHINE_ID=$ROOT/var/lib/dbus/machine-id
VAR_LOG=$ROOT/var/log
EOF

# installer CODE : CODE run in a fresh bash where the installer is sourced, its files in $ROOT. What it prints (its
# errors too) is the answer ; its exit code too. The variables AM_… of the caller go with it.
installer() {
    bash -c '
        source "$INSTALLER" || { echo "the installer could not be sourced"; exit 99; }
        source "$WORK/redirect.sh"
        set +e
        trap - ERR
        eval "$1"
    ' installer "$1" 2>&1
}
# run_dir : the folder of a run of the installer, made for a test of its jobs (RUN_DIR=… in CODE).
new_run_dir() { local dir; dir=$(mktemp -d "$WORK/run.XXXXXX"); printf '%s' "$dir"; }

# fake_release FOLDER VERSION [ARCH] [HELP] : the files of a release of API Maker, with a program that is a script (its
# byte 18, the e_machine of an ELF header, says its processor : b7 for arm64, 3e for x64) : --version says VERSION,
# --help says HELP (by default : the commands of 4.5.0), `edge check` passes unless FAKE_EDGE_REFUSE is set. Its words
# are the ones a version for AWS Marketplace holds (its license, the first password of the default users), unless
# FAKE_NOT_FOR_AWS is set, for Google Cloud Marketplace (its license), unless FAKE_NOT_FOR_GCP is set, and for
# Microsoft Marketplace (its license), unless FAKE_NOT_FOR_AZURE is set. As in an optimized build, it holds no key of
# license.txt in one piece : only what it asks each cloud (the *_SERVER_MARK of the installer).
fake_release() {
    local folder=$1 version=$2 arch=${3:-arm64} byte
    local help=${4:-'api_maker_be edge check [--folder=<folder>] ; api_maker_be store copy|verify --from=<URL> --to=<URL>'}
    case "$arch" in arm64) byte='\xb7' ;; x64) byte='\x3e' ;; *) byte='\x00' ;; esac
    mkdir -p "$folder/admin-panel"
    {
        printf '#!/bin/bash\n#xxxxx'"$byte"'\n'
        if [ -z "${FAKE_NOT_FOR_AWS:-}" ]; then echo '# aws:294406891311:AWS/Marketplace:issuer-fingerprint mustChangePassword'; fi
        if [ -z "${FAKE_NOT_FOR_GCP:-}" ]; then echo '# &format=full&licenses=TRUE'; fi
        if [ -z "${FAKE_NOT_FOR_AZURE:-}" ]; then echo '# /metadata/attested/document?api-version='; fi
        cat <<EOF
case "\${1:-}" in
    --version) echo "api_maker_be $version" ;;
    --help) echo "$help" ;;
    edge) if [ -n "\${FAKE_EDGE_REFUSE:-}" ]; then echo "  - edge.json : refused"; exit 1; fi; echo "fine" ;;
    store) echo "store \$*" >>"\$CALLS"; [ -z "\${FAKE_STORE_FAILS:-}" ] ;;
esac
EOF
    } >"$folder/api_maker_be"
    printf '#!/bin/sh\nexit 0\n' >"$folder/am_agent"
    printf '#!/bin/sh\nexit 0\n' >"$folder/am_tools"
    chmod 644 "$folder/api_maker_be" "$folder/am_agent" "$folder/am_tools"
    echo "$version" >"$folder/VERSION"
    echo '<html><body><app-root></app-root></body></html>' >"$folder/admin-panel/index.html"
}
# fake_archive FILE VERSION [ARCH] [HELP] [TOP] : the archive of such a release (TOP : its top folder, package for npm).
fake_archive() {
    local file=$1 version=$2 arch=${3:-arm64} help=${4:-} top=${5:-api-maker-$2-linux-${3:-arm64}} folder
    folder=$(mktemp -d "$WORK/release.XXXXXX")
    if [ -n "$help" ]; then fake_release "$folder/$top" "$version" "$arch" "$help"; else fake_release "$folder/$top" "$version" "$arch"; fi
    tar -czf "$file" -C "$folder" "$top"
    rm -rf "$folder"
}
