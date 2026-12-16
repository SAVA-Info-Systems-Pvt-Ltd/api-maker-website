#!/usr/bin/env bash
# Disposable Ubuntu servers for the tests of the installer : QEMU virtual machines of the cloud images of Ubuntu, set up
# by cloud-init (root signs in over SSH with the key of the tests). A virtual machine has a kernel of its own : swap,
# the settings of the kernel, Docker and systemd are real there, as on a VPS.
#
#   bash vm.sh up NAME [CPUS] [MEMORY_MB] [DISK_GB] [UBUNTU]   a fresh one (2, 2048, 20, 24.04), once SSH answers
#   bash vm.sh ssh NAME [COMMAND…]                            a command as root in it (standard input passed on)
#   bash vm.sh put NAME FOLDER FILE…                          files copied into a folder of it
#   bash vm.sh reboot NAME                                    rebooted, once SSH answers again
#   bash vm.sh down NAME                                      stopped ; its disk goes
#   bash vm.sh list                                           the ones that run
#
# Needs QEMU (macOS : brew install qemu, with HVF ; Linux : KVM, else it is slow). Its files are in AM_E2E_DIR
# (~/.cache/api-maker-install-e2e) : images/ (the cloud images, downloaded once), key (the SSH key of the tests),
# vms/NAME/ (one virtual machine : its disk, the disk of cloud-init, its console, its port). AM_E2E_USER_DATA=FILE (up) :
# the user data of the virtual machine, as a cloud takes it (ex : a script that installs API Maker).
set -euo pipefail

DIR=${AM_E2E_DIR:-$HOME/.cache/api-maker-install-e2e}
KEY="$DIR/key"

case "$(uname -m)" in
    arm64 | aarch64) ARCH=arm64 QEMU=qemu-system-aarch64 ;;
    x86_64 | amd64) ARCH=amd64 QEMU=qemu-system-x86_64 ;;
    *) echo "vm.sh : no QEMU machine for $(uname -m)" >&2; exit 2 ;;
esac
command -v "$QEMU" >/dev/null || { echo "vm.sh : $QEMU is missing (macOS : brew install qemu ; Ubuntu : apt install qemu-system)" >&2; exit 2; }

say() { printf '%s [vm %s] %s\n' "$(date +%T)" "${NAME:-}" "$*" >&2; }

# MACHINE : the options of a machine of this processor, with the acceleration of this computer. (bash 3.2 of macOS runs
# this file : arrays only, nothing of bash 4.)
MACHINE=()
machine() {
    local accel=tcg cpu=max
    case "$(uname -s)" in
        Darwin) accel=hvf cpu=host ;;
        Linux) if [ -w /dev/kvm ]; then accel=kvm cpu=host; fi ;;
    esac
    if [ "$ARCH" = arm64 ]; then
        local firmware='' candidate
        for candidate in "$(brew --prefix qemu 2>/dev/null || true)/share/qemu/edk2-aarch64-code.fd" \
            /opt/homebrew/share/qemu/edk2-aarch64-code.fd /usr/share/qemu-efi-aarch64/QEMU_EFI.fd /usr/share/AAVMF/AAVMF_CODE.fd \
            /usr/share/qemu/edk2-aarch64-code.fd; do
            if [ -f "$candidate" ]; then firmware=$candidate; break; fi
        done
        [ -n "$firmware" ] || { echo "vm.sh : no UEFI firmware for aarch64 (edk2-aarch64-code.fd)" >&2; exit 2; }
        # shellcheck disable=SC2054 # (the options of QEMU are separated by commas)
        MACHINE=(-machine virt,highmem=on -accel "$accel" -cpu "$cpu" -bios "$firmware")
    else
        MACHINE=(-machine q35 -accel "$accel" -cpu "$cpu")
    fi
}

# image UBUNTU : the cloud image of that Ubuntu, downloaded once.
image() {
    local codename
    case "$1" in
        22.04) codename=jammy ;;
        24.04) codename=noble ;;
        26.04) codename=resolute ;;
        *) echo "vm.sh : Ubuntu $1 ? (22.04, 24.04, 26.04)" >&2; exit 2 ;;
    esac
    local file="$DIR/images/$codename-server-cloudimg-$ARCH.img"
    if [ ! -f "$file" ]; then
        mkdir -p "$DIR/images"
        say "downloading the cloud image of Ubuntu $1"
        curl -fsSL --retry 3 -o "$file.part" "https://cloud-images.ubuntu.com/$codename/current/$codename-server-cloudimg-$ARCH.img"
        mv "$file.part" "$file"
    fi
    printf '%s' "$file"
}

# A port of this computer nothing listens on, kept for one virtual machine : mkdir is atomic, so virtual machines booted
# at once (run.sh, AM_E2E_PARALLEL=1) never take the same one ; down gives it back.
free_port() {
    local port
    mkdir -p "$DIR/ports"
    for port in $(seq 2230 2399); do
        if (exec 3<>"/dev/tcp/127.0.0.1/$port") 2>/dev/null; then continue; fi
        mkdir "$DIR/ports/$port" 2>/dev/null || continue
        printf '%s' "$port"
        return 0
    done
    echo "vm.sh : no free port" >&2
    exit 2
}

SSH_OPTIONS=(-i "$KEY" -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -o LogLevel=ERROR -o ConnectTimeout=5 -o ServerAliveInterval=15)

vm_ssh() {
    ssh "${SSH_OPTIONS[@]}" -p "$(cat "$DIR/vms/$NAME/port")" root@127.0.0.1 "$@"
}

wait_ssh() {
    local _
    for _ in $(seq 1 150); do
        if vm_ssh true </dev/null 2>/dev/null; then return 0; fi
        sleep 2
    done
    say "SSH does not answer after 5 minutes : the end of its console"
    tail -n 30 "$DIR/vms/$NAME/console.log" >&2 || true
    return 1
}

up() {
    local cpus=${1:-2} memory=${2:-2048} disk=${3:-20} ubuntu=${4:-24.04} vm="$DIR/vms/$NAME" base port
    [ ! -e "$vm" ] || { echo "vm.sh : $NAME exists already (vm.sh down $NAME)" >&2; exit 2; }
    mkdir -p "$vm/seed"
    [ -f "$KEY" ] || ssh-keygen -q -t ed25519 -N '' -C api-maker-install-e2e -f "$KEY"
    base=$(image "$ubuntu")
    qemu-img create -q -f qcow2 -F qcow2 -b "$base" "$vm/disk.qcow2" "${disk}G"
    # The key of the tests : in the user data ; in the vendor data (cloud-init uses both) when AM_E2E_USER_DATA gives
    # the user data (a file : a script, as the box of a cloud takes it).
    local config=user-data
    if [ -n "${AM_E2E_USER_DATA:-}" ]; then
        cp "$AM_E2E_USER_DATA" "$vm/seed/user-data"
        config=vendor-data
    fi
    cat >"$vm/seed/$config" <<EOF
#cloud-config
hostname: $NAME
disable_root: false
ssh_pwauth: false
ssh_authorized_keys:
  - $(cat "$KEY.pub")
EOF
    printf 'instance-id: %s-%s\nlocal-hostname: %s\n' "$NAME" "$(date +%s)" "$NAME" >"$vm/seed/meta-data"
    if command -v hdiutil >/dev/null; then
        hdiutil makehybrid -quiet -iso -joliet -default-volume-name cidata -o "$vm/seed.iso" "$vm/seed"
    elif command -v cloud-localds >/dev/null; then
        if [ "$config" = vendor-data ]; then
            cloud-localds -V "$vm/seed/vendor-data" "$vm/seed.iso" "$vm/seed/user-data" "$vm/seed/meta-data"
        else
            cloud-localds "$vm/seed.iso" "$vm/seed/user-data" "$vm/seed/meta-data"
        fi
    else
        genisoimage -quiet -output "$vm/seed.iso" -volid cidata -joliet -rock "$vm/seed"/*
    fi
    port=$(free_port)
    echo "$port" >"$vm/port"
    machine
    say "booting : $cpus cores, $memory MB, $disk GB, Ubuntu $ubuntu, SSH on 127.0.0.1:$port"
    "$QEMU" -name "$NAME" "${MACHINE[@]}" -smp "$cpus" -m "$memory" \
        -drive "if=virtio,file=$vm/disk.qcow2,format=qcow2,discard=unmap,detect-zeroes=unmap" \
        -drive "if=virtio,file=$vm/seed.iso,format=raw,readonly=on" \
        -nic "user,model=virtio-net-pci,hostfwd=tcp:127.0.0.1:$port-:22" \
        -display none -serial "file:$vm/console.log" -daemonize -pidfile "$vm/qemu.pid"
    wait_ssh
    say "up"
}

down() {
    local vm="$DIR/vms/$NAME" pid _
    [ -d "$vm" ] || return 0
    pid=$(cat "$vm/qemu.pid" 2>/dev/null || true)
    if [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null; then
        vm_ssh 'poweroff' </dev/null >/dev/null 2>&1 || true
        for _ in $(seq 1 30); do kill -0 "$pid" 2>/dev/null || break; sleep 1; done
        kill "$pid" 2>/dev/null || true
    fi
    [ -f "$vm/port" ] && rm -rf "$DIR/ports/$(cat "$vm/port")"
    rm -rf "$vm"
    say "down, its disk removed"
}

reboot_vm() {
    local before
    before=$(vm_ssh 'cat /proc/sys/kernel/random/boot_id' </dev/null)
    vm_ssh 'systemctl reboot' </dev/null >/dev/null 2>&1 || true
    sleep 5
    local _
    for _ in $(seq 1 90); do
        if [ "$(vm_ssh 'cat /proc/sys/kernel/random/boot_id' </dev/null 2>/dev/null || true)" != "$before" ] &&
            vm_ssh true </dev/null 2>/dev/null; then
            say "rebooted"
            return 0
        fi
        sleep 2
    done
    say "it did not come back after a reboot"
    return 1
}

command=${1:-}
NAME=${2:-}
case "$command" in
    up) shift 2; up "$@" ;;
    ssh) shift 2; vm_ssh "$@" ;;
    put)
        folder=$3
        shift 3
        vm_ssh "mkdir -p '$folder'" </dev/null
        scp -q "${SSH_OPTIONS[@]}" -P "$(cat "$DIR/vms/$NAME/port")" "$@" "root@127.0.0.1:$folder/"
        ;;
    reboot) reboot_vm ;;
    down) down ;;
    list) ls -1 "$DIR/vms" 2>/dev/null || true ;;
    *) sed -n '2,15p' "$0" | sed 's/^# \{0,1\}//'; exit 2 ;;
esac
