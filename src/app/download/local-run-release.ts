/**
 * The API Maker Launchpad release offered on the /download page.
 *
 * New release : scripts/build.sh --version <x> of the Launchpad repository writes the version and the date
 * here, and the size and SHA-256 of each file of dist/ (scripts/siterelease). Upload the files of dist/ to
 * https://images.apimaker.dev/prod/api_maker_launchpad/ (the version is in the name of each file). The docs
 * link the same files (docs/v4/common/commonText.md, section localRunDownloads) : the same script writes them.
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

const VERSION = '1.3.0';
const FILE = `API-Maker-Launchpad-${VERSION}`;
const DEB = `api-maker-launchpad_${VERSION}`;

export const LOCAL_RUN_RELEASE: LocalRunRelease = {
    version: VERSION,
    date: '2026-12-18',
    baseUrl: 'https://images.apimaker.dev/prod/api_maker_launchpad',
    files: [
        { os: 'macos', arch: 'universal', format: 'dmg', name: `${FILE}-macos-universal.dmg`, size: 20882285, sha256: '6499cff29bf6f9ec0ff7047ea2b067076afd9763b2d61480ff5b412b61b7c02a' },
        { os: 'macos', arch: 'universal', format: 'zip', name: `${FILE}-macos-universal.zip`, size: 23692820, sha256: '7f61d82e7a3749cd37fc5e19490b7809d9a42d0c45ba4987812d92022ddabf91' },
        { os: 'windows', arch: 'x64', format: 'exe', name: `${FILE}-windows-amd64-setup.exe`, size: 11830569, sha256: '92d46de2b05d7c516ef2189be9c16f602d05e793b91a35fb953fba43b6e6d73f' },
        { os: 'windows', arch: 'x64', format: 'zip', name: `${FILE}-windows-amd64.zip`, size: 12111123, sha256: '4d0ac6e726e96a286955fb5782be1e9858d1238e8231d034b7e74686d84ff398' },
        { os: 'windows', arch: 'arm64', format: 'exe', name: `${FILE}-windows-arm64-setup.exe`, size: 10799468, sha256: '50745e559111e8fbe222f4ce54083672c146a679800c870f0796a910fc45c779' },
        { os: 'windows', arch: 'arm64', format: 'zip', name: `${FILE}-windows-arm64.zip`, size: 11178883, sha256: '8ac5a12443a0bb834901328295e37047bc65fb117b500b8ade6dad8e26627dfc' },
        { os: 'linux', arch: 'x64', format: 'deb', name: `${DEB}_amd64.deb`, size: 9919000, sha256: '51f015f80690659d23a2f434f53053d68f8e6c84fb0a63814fe3db9dd47de087' },
        { os: 'linux', arch: 'x64', format: 'tar.gz', name: `${FILE}-linux-amd64.tar.gz`, size: 12043176, sha256: '81ebdbac4c4340a473be3e6c7343d264a62015eea2e8d00cf1a70e708b7ae3d9' },
        { os: 'linux', arch: 'arm64', format: 'deb', name: `${DEB}_arm64.deb`, size: 8960504, sha256: '62abc398e195c63ab284551c43d6ebc82891566bc495a5d8a4844690980e76c5' },
        { os: 'linux', arch: 'arm64', format: 'tar.gz', name: `${FILE}-linux-arm64.tar.gz`, size: 11203144, sha256: '5b5963ec40ea4901168b6cc5acc28dc79020468d4f27af044791a765ab904047' },
    ],
};
