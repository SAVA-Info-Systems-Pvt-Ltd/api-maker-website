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

const VERSION = '1.4.0';
const FILE = `API-Maker-Launchpad-${VERSION}`;
const DEB = `api-maker-launchpad_${VERSION}`;

export const LOCAL_RUN_RELEASE: LocalRunRelease = {
    version: VERSION,
    date: '2026-12-21',
    baseUrl: 'https://images.apimaker.dev/prod/api_maker_launchpad',
    files: [
        { os: 'macos', arch: 'universal', format: 'dmg', name: `${FILE}-macos-universal.dmg`, size: 20883005, sha256: '2dc5e4d057aed631d872cb16fef7579e4b58852f1c38574d7ce44973fa841d28' },
        { os: 'macos', arch: 'universal', format: 'zip', name: `${FILE}-macos-universal.zip`, size: 23692746, sha256: '5c1c4c2f04c5331c0aa5349e902db9283f42784c5eccbcc3f071bb54d84d67ec' },
        { os: 'windows', arch: 'x64', format: 'exe', name: `${FILE}-windows-amd64-setup.exe`, size: 11828860, sha256: 'c1ec6a6f1156c4799f2a21d8c194065f85dc805278ea18f2411cce374a3d001c' },
        { os: 'windows', arch: 'x64', format: 'zip', name: `${FILE}-windows-amd64.zip`, size: 12111218, sha256: '51175634bffbba016f7da84663d03402a4bc9bf5510b5db50169064558116b2b' },
        { os: 'windows', arch: 'arm64', format: 'exe', name: `${FILE}-windows-arm64-setup.exe`, size: 10799086, sha256: 'bfd580e02310d6c80470f33c6f0b8a864052dfc6b47095ec821354b93e156b78' },
        { os: 'windows', arch: 'arm64', format: 'zip', name: `${FILE}-windows-arm64.zip`, size: 11178945, sha256: '7e087485c8703391d2bc8bf740e1890afd0eef12fcaf6b575e5f7ded46a80777' },
        { os: 'linux', arch: 'x64', format: 'deb', name: `${DEB}_amd64.deb`, size: 9916660, sha256: '55f7aaa0a8e08c55da38cda1eee18e93da6928945d83dd93d023679c84794950' },
        { os: 'linux', arch: 'x64', format: 'tar.gz', name: `${FILE}-linux-amd64.tar.gz`, size: 12043583, sha256: '8b5baab79f98b64444169265cbf69dabfc051c2f45f8c720273cff750cd8a3a3' },
        { os: 'linux', arch: 'arm64', format: 'deb', name: `${DEB}_arm64.deb`, size: 8956624, sha256: '453e26e3c3e0b60a5faa5eddf2b30bf413ffcca04ebd711766a753c25d35b35a' },
        { os: 'linux', arch: 'arm64', format: 'tar.gz', name: `${FILE}-linux-arm64.tar.gz`, size: 11203925, sha256: '861b62398e2c7decddf875c5f4cdc59c04c9501ed509f93295476cdc86f62217' },
    ],
};
