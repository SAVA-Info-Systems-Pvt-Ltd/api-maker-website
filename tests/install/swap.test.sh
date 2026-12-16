#!/usr/bin/env bash
# Swap and the settings of the kernel : how much swap a server gets (2 GB a core, 16 GB at most, the swap it has and
# its disk counted), how the file is made (fallocate, else zeros) and kept at boot, and the limits of the kernel for
# many connections. The programs that would change the kernel of the test machine are fakes.
source "$(dirname "$0")/lib.sh"

fake systemd-detect-virt 'echo none; exit 1'
fake df 'echo "Filesystem 1048576-blocks Used Available Capacity Mounted on"; echo "/dev/vda1 20000 2000 ${FAKE_FREE_MB:-17000} 10% /"'
fake nproc 'echo ${FAKE_CORES:-2}'
fresh_root

title "How much swap"
for cores in 1:2000 2:4000 4:8000 8:16000 9:16384 64:16384; do
    equal "${cores%%:*} cores : ${cores#*:} MB" "$(FAKE_CORES=${cores%%:*} installer swap_wanted)" "${cores#*:}"
done
equal "AM_SWAP_MB" "$(AM_SWAP_MB=3000 installer swap_wanted)" 3000

title "What is made"
equal "no swap, a big disk : a file of 4000 MB" "$(installer swap_plan)" "4000 make"
meminfo 2048 4000
equal "4000 MB of swap already : nothing" "$(installer swap_plan)" "0 enough"
meminfo 2048 3800
equal "  nearly (3800 MB) : nothing" "$(installer swap_plan)" "0 enough"
meminfo 2048 1000
printf '/swap.img file 1024000 0 -2\n' >>"$ROOT/proc/swaps"
equal "1000 MB of another swap (Ubuntu's /swap.img) : the file gives the rest" "$(installer swap_plan)" "3000 make"
fresh_root
meminfo 2048 2000
printf '%s file 2048000 0 -2\n' "$ROOT/var/swap.img" >>"$ROOT/proc/swaps"
truncate -s 2000M "$ROOT/var/swap.img"
equal "its own file of an earlier run, too small : made again, whole" "$(installer swap_plan)" "4000 make"
fresh_root
equal "a disk of 6000 MB free : it keeps 4096 MB" "$(FAKE_FREE_MB=6000 installer swap_plan)" "1792 make"
equal "a disk of 4300 MB free : no swap" "$(FAKE_FREE_MB=4300 installer swap_plan)" "0 disk"
equal "AM_SWAP_MB=0 : left as it is" "$(AM_SWAP_MB=0 installer swap_plan)" "0 off"
equal "AM_SWAP_MB=1024" "$(AM_SWAP_MB=1024 installer swap_plan)" "1024 make"

title "The file"
for program in swapoff chattr mkswap; do fake "$program"; done
fake fallocate 'touch "${@: -1}"'
fake swapon 'exit 0'
fake dd 'for a; do case "$a" in of=*) touch "${a#of=}" ;; esac; done'
installer 'make_swap 4000' >/dev/null
out=$(calls)
has "fallocate, of the size" "$out" "fallocate -l 4000M $ROOT/var/swap.img"
has "  not copied on write (btrfs)" "$out" "chattr +C $ROOT/var/swap.img"
has "  mkswap, then swapon" "$out" "mkswap $ROOT/var/swap.img"$'\n'"swapon $ROOT/var/swap.img"
hasnt "  no zeros written" "$out" "dd "
equal "  root only" "$(stat -c %a "$ROOT/var/swap.img")" 600
equal "  in fstab : used at every boot" "$(cat "$ROOT/etc/fstab")" "$ROOT/var/swap.img none swap sw 0 0"
installer 'make_swap 4000' >/dev/null
equal "  once, however many runs" "$(grep -c 'swap.img' "$ROOT/etc/fstab")" 1
forget_calls
fake swapon '[ -f "$WORK/swapon.once" ] && exit 0; touch "$WORK/swapon.once"; echo "swapon: swapfile has holes" >&2; exit 1'
out=$(installer 'make_swap 2048 && echo made')
has "fallocate left holes (swapon refuses) : a file of zeros" "$(calls)" "dd if=/dev/zero of=$ROOT/var/swap.img bs=1M count=2048 status=none"
has "  made" "$out" made
forget_calls
fake swapon 'exit 1'
: >"$ROOT/etc/fstab"
out=$(installer 'make_swap 2048 && echo made || echo "not made"')
equal "swapon refuses both : not made" "$out" "swapon refused the file fallocate made : a file of zeros instead"$'\n'"not made"
refute "  the file goes" test -e "$ROOT/var/swap.img"
equal "  fstab untouched" "$(cat "$ROOT/etc/fstab")" ""
fake swapon 'exit 0'

title "The kernel"
fake modprobe
fake timedatectl
fake sysctl 'case "$1" in -n) name=FAKE_$(printf "%s" "$2" | tr ".-" "__"); printf "%s\n" "${!name:-}" ;; -q) exit ${FAKE_SYSCTL_FAILS:-0} ;; esac'
fresh_root
meminfo 2048 0
installer 'tune_kernel' >/dev/null
settings=$(grep -v '^#' "$ROOT/etc/sysctl.d/90-api-maker.conf")
equal "2 GB of memory : 256 tracked connections a MB, the settings of Launchpad, the ports and the clients that go" "$settings" "vm.swappiness = 10
vm.overcommit_memory = 1
vm.max_map_count = 262144
net.core.somaxconn = 16384
net.ipv4.tcp_max_syn_backlog = 16384
net.core.netdev_max_backlog = 16384
fs.file-max = 2097152
fs.nr_open = 2097152
fs.inotify.max_user_watches = 524288
net.netfilter.nf_conntrack_max = 524288
net.netfilter.nf_conntrack_tcp_timeout_time_wait = 30
net.ipv4.ip_local_port_range = 32768 65535
net.ipv4.ip_local_reserved_ports = 38246,4626,7479,8080,8081
net.ipv4.tcp_fin_timeout = 15
net.ipv4.tcp_tw_reuse = 1
net.ipv4.tcp_slow_start_after_idle = 0"
equal "the table of connections loaded at boot" "$(grep -v '^#' "$ROOT/etc/modules-load.d/api-maker.conf")" nf_conntrack
equal "  its index : a place for every four" "$(grep -v '^#' "$ROOT/etc/modprobe.d/api-maker.conf")" "options nf_conntrack hashsize=131072"
equal "  and now" "$(cat "$ROOT/sys/module/nf_conntrack/parameters/hashsize")" 131072
has "applied now" "$(calls)" "sysctl -q -p $ROOT/etc/sysctl.d/90-api-maker.conf"
has "  the clock kept right" "$(calls)" "timedatectl set-ntp true"
meminfo 256 0
installer 'tune_kernel' >/dev/null
has "256 MB : 131072 at the least" "$(cat "$ROOT/etc/sysctl.d/90-api-maker.conf")" "net.netfilter.nf_conntrack_max = 131072"
meminfo 98304 0
installer 'tune_kernel' >/dev/null
has "96 GB : 16777216 at the most" "$(cat "$ROOT/etc/sysctl.d/90-api-maker.conf")" "net.netfilter.nf_conntrack_max = 16777216"
has "  open files : twice that" "$(cat "$ROOT/etc/sysctl.d/90-api-maker.conf")" "fs.nr_open = 33554432"
meminfo 2048 0
FAKE_net_core_somaxconn=65535 FAKE_fs_file_max=9223372036854775807 FAKE_vm_swappiness=1 FAKE_net_netfilter_nf_conntrack_max=2000000 installer 'tune_kernel' >/dev/null
settings=$(cat "$ROOT/etc/sysctl.d/90-api-maker.conf")
has "what the server has more of stays : somaxconn" "$settings" "net.core.somaxconn = 65535"
has "  file-max" "$settings" "fs.file-max = 9223372036854775807"
has "  the table" "$settings" "net.netfilter.nf_conntrack_max = 2000000"
has "  a lower swappiness" "$settings" "vm.swappiness = 1"
FAKE_net_core_netdev_max_backlog=65536 FAKE_net_ipv4_ip_local_port_range=$'1024\t65000' FAKE_net_ipv4_ip_local_reserved_ports=8080,9000-9010 FAKE_net_ipv4_tcp_fin_timeout=10 installer 'tune_kernel' >/dev/null
settings=$(cat "$ROOT/etc/sysctl.d/90-api-maker.conf")
has "  the queue of the network card" "$settings" "net.core.netdev_max_backlog = 65536"
has "  a range of ports wider below : kept, up to 65535" "$settings" "net.ipv4.ip_local_port_range = 1024 65535"
has "  the ports kept already stay, the ones of the installation are added once" "$settings" "net.ipv4.ip_local_reserved_ports = 8080,9000-9010,38246,4626,7479,8081"
has "  a shorter wait for the clients that went" "$settings" "net.ipv4.tcp_fin_timeout = 10"
FAKE_net_ipv4_ip_local_port_range=$'40000\t50000' installer 'tune_kernel' >/dev/null
has "a narrower range : 32768 to 65535" "$(cat "$ROOT/etc/sysctl.d/90-api-maker.conf")" "net.ipv4.ip_local_port_range = 32768 65535"
installer 'API_PORT=5000 PANEL_PORT=5001 REDIS_PORT=6400 PROXY=none; tune_kernel' >/dev/null
has "nothing in front of API Maker : its ports alone kept out" "$(cat "$ROOT/etc/sysctl.d/90-api-maker.conf")" "net.ipv4.ip_local_reserved_ports = 5000,5001,6400"
installer 'SSL=yes; tune_kernel' >/dev/null
has "  HTTPS : not the ports of the web server without it" "$(cat "$ROOT/etc/sysctl.d/90-api-maker.conf")" "net.ipv4.ip_local_reserved_ports = 38246,4626,7479"
has "settings the kernel refuses : a warning" "$(FAKE_SYSCTL_FAILS=1 installer 'tune_kernel')" "Some settings of the kernel were refused"

title "Swap and kernel, one job"
forget_calls
run=$(new_run_dir)
out=$(installer "RUN_DIR=$run JOB_NAME=system; job_system; cat $run/system.said")
has "said : the swap made, the table" "$out" "MB of swap ($ROOT/var/swap.img : 4000 MB, at every boot too), room for"
has "  the file made" "$(calls)" "fallocate -l 4000M"
forget_calls
out=$(FAKE_FREE_MB=4200 installer "RUN_DIR=$run JOB_NAME=system; job_system")
has "a full disk : a warning, the kernel set all the same" "$out" "No swap was added : the disk keeps 4096 MB free beside it"
has "  the kernel set" "$(calls)" "sysctl -q -p"
forget_calls
out=$(installer "RUN_DIR=$run JOB_NAME=system IN_CONTAINER=1; job_system; cat $run/system.said")
has "a container : nothing, said" "$out" "this server is a container, they belong to its host"
equal "  not a call" "$(calls)" ""

title "Open files"
limits='open_file_limits; echo "$OPEN_FILES $CADDY_OPEN_FILES"'
equal "a table of 524288 : 1048576 for API Maker, 2097152 for Caddy" "$(FAKE_net_netfilter_nf_conntrack_max=524288 FAKE_fs_nr_open=2097152 installer "$limits")" "1048576 2097152"
equal "a table of 4000000 : as many" "$(FAKE_net_netfilter_nf_conntrack_max=4000000 FAKE_fs_nr_open=8000000 installer "$limits")" "4000000 8000000"
equal "  never more than fs.nr_open" "$(FAKE_net_netfilter_nf_conntrack_max=4000000 FAKE_fs_nr_open=5000000 installer "$limits")" "4000000 5000000"
equal "a container : the defaults" "$(installer "IN_CONTAINER=1; $limits")" "1048576 1048576"

finish
