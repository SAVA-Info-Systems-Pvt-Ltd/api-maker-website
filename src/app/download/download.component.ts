import { AfterViewInit, Component, OnDestroy, PLATFORM_ID, inject } from '@angular/core';
import { CommonModule, DOCUMENT, isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FooterComponent } from '../footer/footer.component';
import { GITHUB } from '../shared/editions';
import { SeoService } from '../shared/seo.service';
import { V_LAUNCHPAD_CLOUD_MODE } from '../videos/data/videos/launchpad-cloud-mode';
import { V_LAUNCHPAD_DATABASES } from '../videos/data/videos/launchpad-databases';
import { V_LAUNCHPAD_LOCAL_MODE } from '../videos/data/videos/launchpad-local-mode';
import { V_LAUNCHPAD_PROJECTS } from '../videos/data/videos/launchpad-projects';
import { VideoSpotlightComponent } from '../videos/video-spotlight/video-spotlight.component';
import { LOCAL_RUN_RELEASE, LocalRunArch, LocalRunFile, LocalRunFormat, LocalRunOs } from './local-run-release';

export interface DownloadFile extends LocalRunFile {
    url: string;
    sizeText: string;
    label: string;
    ext: string;
    icon: string;
}

type CpuArch = 'x64' | 'arm64';

// User-Agent Client Hints : Chromium browsers only, so every field is optional.
interface UserAgentData {
    mobile?: boolean;
    platform?: string;
    getHighEntropyValues?(hints: string[]): Promise<{ architecture?: string }>;
}

const FILE_TYPES: Record<string, { label: string; icon: string }> = {
    'macos-dmg': { label: 'Disk image', icon: 'fa-solid fa-compact-disc' },
    'macos-zip': { label: 'Zip archive', icon: 'fa-solid fa-file-zipper' },
    'windows-exe': { label: 'Installer', icon: 'fa-solid fa-box-open' },
    'windows-zip': { label: 'Portable', icon: 'fa-solid fa-file-zipper' },
    'linux-deb': { label: 'Debian / Ubuntu', icon: 'fa-brands fa-ubuntu' },
    'linux-tar.gz': { label: 'Any distribution', icon: 'fa-brands fa-linux' },
};

@Component({
    selector: 'app-download',
    standalone: true,
    imports: [CommonModule, RouterLink, FooterComponent, VideoSpotlightComponent],
    templateUrl: './download.component.html',
    styleUrl: './download.component.scss'
})
export class DownloadComponent implements AfterViewInit, OnDestroy {
    // Launchpad on video : the first one plays on the page
    readonly launchpadVideo = V_LAUNCHPAD_LOCAL_MODE;
    readonly launchpadMore = [V_LAUNCHPAD_DATABASES, V_LAUNCHPAD_PROJECTS, V_LAUNCHPAD_CLOUD_MODE];
    readonly launchpadLink = { label: 'Every Launchpad video', path: '/videos/playlists/launchpad' };

    private readonly platformId = inject(PLATFORM_ID);
    private readonly document = inject(DOCUMENT);

    readonly githubUrl: string = GITHUB.engine;
    readonly release = LOCAL_RUN_RELEASE;
    readonly files: DownloadFile[] = LOCAL_RUN_RELEASE.files.map(file => ({
        ...file,
        url: `${LOCAL_RUN_RELEASE.baseUrl}/${file.name}`,
        sizeText: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
        label: FILE_TYPES[`${file.os}-${file.format}`].label,
        ext: `.${file.format}`,
        icon: FILE_TYPES[`${file.os}-${file.format}`].icon,
    }));

    readonly osList: LocalRunOs[] = ['macos', 'windows', 'linux'];

    readonly dockerApps: Record<LocalRunOs, string[]> = {
        macos: ['Docker Desktop', 'OrbStack', 'Rancher Desktop', 'Colima'],
        windows: ['Docker Desktop', 'Rancher Desktop'],
        linux: ['Docker Engine', 'Docker Desktop', 'Rancher Desktop'],
    };

    readonly databases = [
        { name: 'PostgreSQL', logo: 'postgresql', at: '1 / 1' },
        { name: 'MySQL', logo: 'mysql', at: '1 / 3' },
        { name: 'MariaDB', logo: 'mariadb', at: '3 / 1' },
        { name: 'MongoDB', logo: 'mongodb', at: '3 / 3' },
    ];

    // Detected in the browser only : the prerendered page offers every platform.
    os: LocalRunOs | null = null;
    isMobile = false;
    linuxFormat: LocalRunFormat = 'deb';
    arch: Record<'windows' | 'linux', CpuArch> = { windows: 'x64', linux: 'x64' };
    guideOs: LocalRunOs = 'macos';
    copied = '';
    private copiedTimer: ReturnType<typeof setTimeout> | undefined;

    constructor() {
        const description = 'Download API Maker Launchpad for macOS, Windows and Linux: run the open source API Maker with PostgreSQL, MySQL or '
            + 'MongoDB on your computer or server.';
        inject(SeoService).set({
            title: 'Download API Maker Launchpad – macOS, Windows & Linux',
            description,
            path: '/download',
            crumbs: [{ name: 'Download', path: '/download' }],
            jsonLd: [this.softwareSchema(description)],
        });
    }

    ngAfterViewInit(): void {
        // After hydration, so the prerendered markup is never replaced while it is being hydrated.
        if (isPlatformBrowser(this.platformId)) setTimeout(() => this.detectPlatform());
    }

    ngOnDestroy(): void {
        clearTimeout(this.copiedTimer);
    }

    /** The file offered by the hero button : the one that fits the detected computer. */
    get heroFile(): DownloadFile | null {
        switch (this.os) {
            case 'macos': return this.file('macos', 'universal', 'dmg');
            case 'windows': return this.file('windows', this.arch.windows, 'exe');
            case 'linux': return this.file('linux', this.arch.linux, this.linuxFormat);
            default: return null;
        }
    }

    get debCommand(): string {
        return `sudo apt install ./${this.file('linux', this.arch.linux, 'deb')?.name}`;
    }

    get tarCommand(): string {
        const name = this.file('linux', this.arch.linux, 'tar.gz')?.name || '';
        return `tar -xzf ${name} && ./${name.replace(/\.tar\.gz$/, '')}/install.sh`;
    }

    filesOf(os: LocalRunOs, arch: LocalRunArch): DownloadFile[] {
        return this.files.filter(file => file.os === os && file.arch === arch);
    }

    file(os: LocalRunOs, arch: LocalRunArch, format: LocalRunFormat): DownloadFile | null {
        return this.files.find(file => file.os === os && file.arch === arch && file.format === format) || null;
    }

    osIcon(os: LocalRunOs): string {
        return { macos: 'fa-apple', windows: 'fa-windows', linux: 'fa-linux' }[os];
    }

    osName(os: LocalRunOs): string {
        return { macos: 'macOS', windows: 'Windows', linux: 'Linux' }[os];
    }

    archName(arch: LocalRunArch): string {
        return { universal: 'Apple silicon & Intel', x64: 'x64', arm64: 'ARM64' }[arch];
    }

    scrollToSection(id: string): void {
        this.document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    copy(text: string, key: string): void {
        const done = () => {
            this.copied = key;
            clearTimeout(this.copiedTimer);
            this.copiedTimer = setTimeout(() => this.copied = '', 1800);
        };
        if (navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(text).then(done, () => {
                this.copyWithTextarea(text);
                done();
            });
        } else {
            this.copyWithTextarea(text);
            done();
        }
    }

    onCardMouseMove(event: MouseEvent): void {
        const card = event.currentTarget as HTMLElement;
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--x', `${event.clientX - rect.left}px`);
        card.style.setProperty('--y', `${event.clientY - rect.top}px`);
    }

    onCardMouseLeave(event: MouseEvent): void {
        const card = event.currentTarget as HTMLElement;
        card.style.removeProperty('--x');
        card.style.removeProperty('--y');
    }

    private detectPlatform(): void {
        const ua = navigator.userAgent || '';
        const uaData = (navigator as Navigator & { userAgentData?: UserAgentData }).userAgentData;
        const platform = (uaData?.platform || navigator.platform || '').toLowerCase();

        // iPadOS reports a Mac : only real Macs have no touch screen.
        const isIpad = platform.startsWith('mac') && navigator.maxTouchPoints > 1;
        if (uaData?.mobile || isIpad || /android|iphone|ipad|ipod/i.test(ua)) {
            this.isMobile = true;
            return;
        }

        if (platform.startsWith('win') || /windows nt/i.test(ua)) this.os = 'windows';
        else if (platform.startsWith('mac') || /macintosh|mac os x/i.test(ua)) this.os = 'macos';
        else if (/linux|cros|chrome os|x11/.test(platform) || /linux|cros|x11/i.test(ua)) this.os = 'linux';
        else return;

        this.guideOs = this.os;
        if (this.os === 'macos') return; // One universal app : the processor does not matter.

        const os = this.os;
        if (/aarch64|arm64|armv8/i.test(ua) || /aarch64|arm/.test(platform)) this.arch[os] = 'arm64';
        if (/fedora|red hat|suse|arch linux|manjaro|gentoo|centos/i.test(ua)) this.linuxFormat = 'tar.gz';

        // Windows browsers always say "x64" in the User-Agent, even on ARM : ask the client hints.
        uaData?.getHighEntropyValues?.(['architecture']).then(values => {
            if (values.architecture === 'arm') this.arch[os] = 'arm64';
        }).catch(() => undefined);
    }

    private copyWithTextarea(text: string): void {
        const textarea = this.document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        this.document.body.appendChild(textarea);
        textarea.select();
        this.document.execCommand('copy');
        this.document.body.removeChild(textarea);
    }

    // The desktop app, in the structured data of the page
    private softwareSchema(description: string): Record<string, unknown> {
        return {
            '@type': 'SoftwareApplication',
            'name': 'API Maker Launchpad',
            'applicationCategory': 'DeveloperApplication',
            'operatingSystem': 'macOS 13+, Windows 10, Windows 11, Linux',
            'softwareVersion': this.release.version,
            'datePublished': this.release.date,
            'description': description,
            'url': 'https://apimaker.dev/download',
            'downloadUrl': this.files.map(file => file.url),
            'isAccessibleForFree': true,
            'offers': { '@type': 'Offer', 'price': '0', 'priceCurrency': 'USD' },
            'publisher': { '@id': 'https://apimaker.dev/#organization' },
        };
    }
}
