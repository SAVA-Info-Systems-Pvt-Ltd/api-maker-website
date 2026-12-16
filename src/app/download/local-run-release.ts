/**
 * The API Maker Launchpad release offered on the /download page.
 *
 * New release : upload the files of api_maker_local_run/dist (scripts/build.sh) to
 * https://images.apimaker.dev/prod/api_maker_launchpad/ (the version is in the name of each file), then update the
 * version, the date, and the size (bytes) and SHA-256 of each file (dist/SHA256SUMS.txt) below. The docs link the
 * same files : change the version in api_maker_docs_rust/docs/v4/common/commonText.md (section localRunDownloads) too.
 */

export type LocalRunOs = 'macos' | 'windows' | 'linux';
export type LocalRunArch = 'universal' | 'x64' | 'arm64';
export type LocalRunFormat = 'dmg' | 'exe' | 'zip' | 'deb' | 'tar.gz';

export interface LocalRunFile {
    os: LocalRunOs;
    arch: LocalRunArch;
    format: LocalRunFormat;
    name: string;
    size: number;
    sha256: string;
}

export interface LocalRunRelease {
    version: string;
    date: string;
    baseUrl: string;
    files: LocalRunFile[];
}

const VERSION = '1.0.2';
const FILE = `API-Maker-Launchpad-${VERSION}`;
const DEB = `api-maker-launchpad_${VERSION}`;

export const LOCAL_RUN_RELEASE: LocalRunRelease = {
    version: VERSION,
    date: '2026-11-30',
    baseUrl: 'https://images.apimaker.dev/prod/api_maker_launchpad',
    files: [
        { os: 'macos', arch: 'universal', format: 'dmg', name: `${FILE}-macos-universal.dmg`, size: 25759615, sha256: '029674feb1133efa5400099b93dc739bc4d4c5256fd5c1fac713fa1e78f866ca' },
        { os: 'macos', arch: 'universal', format: 'zip', name: `${FILE}-macos-universal.zip`, size: 22560403, sha256: '206442663ced23f90079480e6b71c9aaaaa983ed4d933dba824aaac0a9a0b9ab' },
        { os: 'windows', arch: 'x64', format: 'exe', name: `${FILE}-windows-amd64-setup.exe`, size: 13618290, sha256: '12cf650d6f74a36958fce67c532e510c39800671730fa9d3a66d29d1d0b1ff30' },
        { os: 'windows', arch: 'x64', format: 'zip', name: `${FILE}-windows-amd64.zip`, size: 11665389, sha256: 'ba4027269f2a022f6168f03675d6db09d6e46a3a099aa8efde05e164e0b9c97b' },
        { os: 'windows', arch: 'arm64', format: 'exe', name: `${FILE}-windows-arm64-setup.exe`, size: 12755904, sha256: 'ecde18cf87c6a03b4d7333f195b64ac04ca4f57f84a44eb292c29c64c81e233f' },
        { os: 'windows', arch: 'arm64', format: 'zip', name: `${FILE}-windows-arm64.zip`, size: 10796682, sha256: 'ef99782fb016540a801005d8b250f86a54aa32dc52bba136f88bdd5f69dee17b' },
        { os: 'linux', arch: 'x64', format: 'deb', name: `${DEB}_amd64.deb`, size: 9476424, sha256: '7d765a7bb829f9f287850846bfa87e011e11f6c82f65c1e84e8123b3f5f7ed52' },
        { os: 'linux', arch: 'x64', format: 'tar.gz', name: `${FILE}-linux-amd64.tar.gz`, size: 11391082, sha256: '6f5fc026b0d15688b24151722d93d04186cfb6ec2c93ad6554d68023649373ef' },
        { os: 'linux', arch: 'arm64', format: 'deb', name: `${DEB}_arm64.deb`, size: 8783948, sha256: '4b3e487bb1f98ea946a6723f743723583e454da4de84d83791f5416d6115b128' },
        { os: 'linux', arch: 'arm64', format: 'tar.gz', name: `${FILE}-linux-arm64.tar.gz`, size: 10609160, sha256: '56e18ca7a9fa00352864bbef448f545ce50ae5d8641c40e6db3f103591ad09ef' },
    ],
};
