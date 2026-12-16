#!/usr/bin/env bash
# The release of API Maker : read from npm (its version, its SHA-512) or from a release archive (AM_PACKAGE, its
# SHA-256), unpacked in releases/<version> and checked before anything else changes : its files, its processor, it
# starts, it keeps its data in SQLite, it has a built-in web server when it is asked for. The registry of npm is a
# folder of the test (file://), the programs of the releases are scripts.
source "$(dirname "$0")/lib.sh"

fresh_root
NPM=$WORK/npm
mkdir -p "$NPM/tarballs"
for version in 4.4.2 4.5.0 5.0.0; do fake_archive "$NPM/tarballs/engine-$version.tgz" "$version" arm64 "" package; done
sha512() { printf 'sha512-%s' "$(openssl dgst -sha512 -binary "$1" | openssl base64 -A)"; }
# registry LATEST [BAD_INTEGRITY] : the metadata npm answers for the package of linux-arm64.
registry() {
    local latest=$1 bad=${2:-} json
    json=$(jq -n --arg latest "$latest" --arg npm "$NPM" --arg i442 "$(sha512 "$NPM/tarballs/engine-4.4.2.tgz")" \
        --arg i450 "${bad:-$(sha512 "$NPM/tarballs/engine-4.5.0.tgz")}" --arg i500 "$(sha512 "$NPM/tarballs/engine-5.0.0.tgz")" '
        {name: "@sava-info-systems/api-maker-engine-linux-arm64", "dist-tags": {latest: $latest},
         versions: {"4.4.2": {dist: {tarball: "file://\($npm)/tarballs/engine-4.4.2.tgz", integrity: $i442}},
                    "4.5.0": {dist: {tarball: "file://\($npm)/tarballs/engine-4.5.0.tgz", integrity: $i450}},
                    "5.0.0": {dist: {tarball: "file://\($npm)/tarballs/engine-5.0.0.tgz", integrity: $i500}}}}')
    # (curl reads a file:// URL with its %2f as it is, or as a /)
    mkdir -p "$NPM/registry/@sava-info-systems"
    printf '%s' "$json" >"$NPM/registry/@sava-info-systems%2fapi-maker-engine-linux-arm64"
    printf '%s' "$json" >"$NPM/registry/@sava-info-systems/api-maker-engine-linux-arm64"
}
# release : the job of the release, as the installer runs it, and what it made.
release() {
    local run
    run=$(new_run_dir)
    installer "RUN_DIR=$run ARCH=\${FAKE_ARCH:-arm64} PROXY=\${AM_PROXY:-builtin} VERSION_WANTED=\${AM_VERSION:-latest} PACKAGE=\${AM_PACKAGE:-}
        NPM_REGISTRY=file://$NPM/registry NPM_SCOPE=@sava-info-systems
        (set -Eeuo pipefail; JOB_NAME=release IN_JOB=1; job_release); echo \"exit \$?\"
        echo \"version \$(cat $run/release.version 2>/dev/null) staged \$(cat $run/release.staged 2>/dev/null)\"
        cat $run/release.said 2>/dev/null; echo"
}
releases() { ls "$ROOT/root/projects/api_maker/releases" 2>/dev/null | tr '\n' ' '; }

title "From npm"
registry 4.5.0
out=$(release)
has "the latest version" "$out" "exit 0
version 4.5.0 staged $ROOT/root/projects/api_maker/releases/4.5.0"
has "  said" "$out" "API Maker 4.5.0 : downloaded, checked, ready in $ROOT/root/projects/api_maker/releases/4.5.0"
has "  its SHA-512 checked" "$out" "Checked : the sha512 of the download"
staged=$ROOT/root/projects/api_maker/releases/4.5.0
equal "  its programs can run" "$(stat -c %a "$staged/api_maker_be" "$staged/am_agent" "$staged/am_tools" | tr '\n' ' ')" "755 755 755 "
check "  its admin panel" test -f "$staged/admin-panel/index.html"
refute "  the download folder is gone" test -e "$ROOT/root/projects/api_maker/.download"
fresh_root
equal "AM_VERSION=4.4.2" "$(AM_VERSION=4.4.2 release | grep '^version ')" "version 4.4.2 staged $ROOT/root/projects/api_maker/releases/4.4.2"
out=$(AM_VERSION=4.9.9 release)
has "a version npm does not have : refused, with the ones it has" "$out" "API Maker 4.9.9 is not published for linux-arm64. Published : 4.4.2, 4.5.0, 5.0.0"
has "  the job fails" "$out" "exit 1"
registry 4.5.0 "sha512-AAAA"
out=$(release)
has "a download that is not what npm says : refused" "$out" "The download of API Maker 4.5.0 is damaged : its sha512 is not the one of npm"
equal "  nothing staged" "$(releases)" "4.4.2 "
registry 5.0.0
has "a version 5 : said" "$(release)" "Version 5.0.0 is not a version 4 of API Maker."
out=$(installer "RUN_DIR=$(new_run_dir) ARCH=arm64 VERSION_WANTED=latest PACKAGE= NPM_REGISTRY=file://$WORK/nowhere NPM_SCOPE=@sava-info-systems
    (set -Eeuo pipefail; JOB_NAME=release IN_JOB=1; job_release)")
has "no registry : said" "$out" "The release of API Maker for linux-arm64 could not be read from file://$WORK/nowhere"

title "From npm, before jq is installed (Ubuntu 22.04 has none : it comes with the packages of the installer)"
# Every program of the system but jq : Python reads the metadata of npm.
nojq=$WORK/nojq
mkdir -p "$nojq"
for program in /usr/bin/* /bin/*; do
    name=${program##*/}
    [ "$name" = jq ] || [ -e "$nojq/$name" ] || ln -s "$program" "$nojq/$name"
done
registry 4.5.0
metadata="$NPM/registry/@sava-info-systems/api-maker-engine-linux-arm64"
fields='echo "$(npm_field "$1" latest) | $(npm_field "$1" versions) | $(npm_field "$1" tarball 4.4.2) | $(npm_field "$1" integrity 9.9.9)"'
with_jq=$(installer "set -- $metadata; $fields")
equal "jq : the latest version, all of them, a tarball, nothing for a version npm does not have" "$with_jq" "4.5.0 | 4.4.2, 4.5.0, 5.0.0 | file://$NPM/tarballs/engine-4.4.2.tgz | "
equal "  Python : the same" "$(PATH="$WORK/bin:$nojq" installer "set -- $metadata; $fields")" "$with_jq"
fresh_root
out=$(PATH="$WORK/bin:$nojq" release)
has "  the latest version, downloaded at once" "$out" "exit 0
version 4.5.0 staged $ROOT/root/projects/api_maker/releases/4.5.0"
has "  its SHA-512 checked" "$out" "Checked : the sha512 of the download"

title "From a release archive (AM_PACKAGE)"
fresh_root
fake_archive "$WORK/api-maker-4.5.0-linux-arm64.tar.gz" 4.5.0 arm64
out=$(AM_PACKAGE="$WORK/api-maker-4.5.0-linux-arm64.tar.gz" release)
has "a file" "$out" "exit 0
version 4.5.0 staged $ROOT/root/projects/api_maker/releases/4.5.0"
(cd "$WORK" && sha256sum api-maker-4.5.0-linux-arm64.tar.gz >api-maker-4.5.0-linux-arm64.tar.gz.sha256)
has "  its SHA-256 beside it : checked" "$(AM_PACKAGE="$WORK/api-maker-4.5.0-linux-arm64.tar.gz" release)" "Checked : the SHA-256 of the release archive"
echo "0000000000000000000000000000000000000000000000000000000000000000  api-maker-4.5.0-linux-arm64.tar.gz" >"$WORK/api-maker-4.5.0-linux-arm64.tar.gz.sha256"
has "  a SHA-256 that does not match : refused" "$(AM_PACKAGE="$WORK/api-maker-4.5.0-linux-arm64.tar.gz" release)" "The release archive is damaged : its SHA-256 is not the one of api-maker-4.5.0-linux-arm64.tar.gz.sha256"
rm -f "$WORK/api-maker-4.5.0-linux-arm64.tar.gz.sha256"
has "a URL" "$(AM_PACKAGE="file://$WORK/api-maker-4.5.0-linux-arm64.tar.gz" release)" "exit 0"
has "the version asked is not the one of the archive : refused" "$(AM_VERSION=4.4.2 AM_PACKAGE="$WORK/api-maker-4.5.0-linux-arm64.tar.gz" release)" "The archive is version 4.5.0, 4.4.2 was asked."
fake_archive "$WORK/npm-4.5.0.tgz" 4.5.0 arm64 "" package
has "the .tgz of npm (its folder : package)" "$(AM_PACKAGE="$WORK/npm-4.5.0.tgz" release)" "exit 0"
echo "not an archive" >"$WORK/broken.tar.gz"
has "not an archive : refused" "$(AM_PACKAGE="$WORK/broken.tar.gz" release)" "The release archive can not be unpacked."

title "What a release must be"
# archive_without FILE… : the archive of 4.5.0 without these files.
archive_without() {
    local folder
    folder=$(mktemp -d "$WORK/without.XXXXXX")
    fake_release "$folder/api-maker-4.5.0-linux-arm64" 4.5.0 arm64
    (cd "$folder/api-maker-4.5.0-linux-arm64" && rm -rf "$@")
    tar -czf "$WORK/without.tar.gz" -C "$folder" .
    rm -rf "$folder"
    printf '%s' "$WORK/without.tar.gz"
}
has "no api_maker_be : refused" "$(AM_PACKAGE=$(archive_without api_maker_be) release)" "The release archive holds no api_maker_be."
has "no am_agent : refused" "$(AM_PACKAGE=$(archive_without am_agent) release)" "The release archive holds no am_agent"
has "no admin panel : refused" "$(AM_PACKAGE=$(archive_without admin-panel) release)" "The release archive holds no admin panel"
has "no VERSION : refused" "$(AM_PACKAGE=$(archive_without VERSION) release)" "The release archive has no VERSION."
fake_archive "$WORK/x64.tar.gz" 4.5.0 x64
has "for x86-64, on ARM : refused" "$(AM_PACKAGE="$WORK/x64.tar.gz" release)" "The release is for another processor than this"
has "  for x86-64, on x86-64 : taken" "$(FAKE_ARCH=x64 AM_PACKAGE="$WORK/x64.tar.gz" release)" "exit 0"
fake_archive "$WORK/old.tar.gz" 4.4.2 arm64 "api_maker_be edge check [--folder=<folder>]"
has "a version without SQLite (4.4) : refused" "$(AM_PACKAGE="$WORK/old.tar.gz" release)" "API Maker 4.4.2 keeps its data in MongoDB only : this installer installs 4.5.0 or newer"
fake_archive "$WORK/no-edge.tar.gz" 4.5.0 arm64 "api_maker_be store copy|verify --from=<URL> --to=<URL>"
has "the built-in web server (the default), a version without it : refused" "$(AM_PACKAGE="$WORK/no-edge.tar.gz" release)" "API Maker 4.5.0 has no built-in web server"
has "  with Caddy : taken" "$(AM_PROXY=caddy AM_PACKAGE="$WORK/no-edge.tar.gz" release)" "exit 0"
folder=$(mktemp -d "$WORK/dead.XXXXXX")
fake_release "$folder/api-maker-4.5.0-linux-arm64" 4.5.0 arm64
printf '#!/bin/bash\n#xxxxx\xb7\necho "error while loading shared libraries: libssl.so.3" >&2; exit 127\n' >"$folder/api-maker-4.5.0-linux-arm64/api_maker_be"
tar -czf "$WORK/dead.tar.gz" -C "$folder" .
has "a program that does not start here : refused, with what it says" "$(AM_PACKAGE="$WORK/dead.tar.gz" release)" "api_maker_be 4.5.0 does not start on this server : error while loading shared libraries: libssl.so.3"

title "A run done again"
fresh_root
AM_PACKAGE="$WORK/api-maker-4.5.0-linux-arm64.tar.gz" release >/dev/null
touch "$ROOT/root/projects/api_maker/releases/4.5.0/left-by-the-earlier-run"
AM_PACKAGE="$WORK/api-maker-4.5.0-linux-arm64.tar.gz" release >/dev/null
refute "the version of the earlier run is replaced, whole" test -e "$ROOT/root/projects/api_maker/releases/4.5.0/left-by-the-earlier-run"

finish
