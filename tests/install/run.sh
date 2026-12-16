#!/usr/bin/env bash
# The tests of the installer (public/v4/install.sh).
#
#   bash tests/install/run.sh [NAME…]        the tests of its functions (*.test.sh, or the ones named : settings swap…)
#   bash tests/install/e2e/run.sh [SCENARIO…]  real installations on fresh Ubuntu virtual machines (QEMU)
#
# The tests of its functions need Linux, bash 4.4 or newer and jq (Ubuntu 22.04 and newer have them) : they run where
# they are on such a machine. Elsewhere (macOS) they run in a virtual machine of e2e/vm.sh, made for them and removed
# after. They change nothing of the machine they run on : every file is in a folder of the test, every program that
# would change the server is a fake.
set -uo pipefail
here=$(cd "$(dirname "$0")" && pwd)
site=$(cd "$here/../.." && pwd)

names=("$@")
[ "${#names[@]}" -gt 0 ] || names=(settings jobs swap packages release files main image)

if [ "$(uname -s)" = Linux ] && [ "${BASH_VERSINFO[0]}" -ge 4 ] && command -v jq >/dev/null; then
    failed=0
    for name in "${names[@]}"; do
        echo "==== $name"
        bash "$here/$name.test.sh" || failed=$((failed + 1))
        echo
    done
    if [ "$failed" = 0 ]; then echo "Every test file passed (${#names[@]})."; else echo "$failed test file(s) failed."; fi
    exit "$failed"
fi

# Not Linux : in a virtual machine of the tests.
vm="unit-$$"
trap 'bash "$here/e2e/vm.sh" down "$vm" >/dev/null 2>&1' EXIT
bash "$here/e2e/vm.sh" up "$vm" 2 2048 10 24.04 || exit 2
bash "$here/e2e/vm.sh" ssh "$vm" 'mkdir -p /root/site/public/v4 /root/site/tests/install' </dev/null
bash "$here/e2e/vm.sh" put "$vm" /root/site/public/v4 "$site/public/v4/install.sh"
bash "$here/e2e/vm.sh" put "$vm" /root/site/tests/install "$here"/*.sh
bash "$here/e2e/vm.sh" ssh "$vm" "bash /root/site/tests/install/run.sh ${names[*]}" </dev/null
