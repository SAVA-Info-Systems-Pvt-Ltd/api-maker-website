/*
 * What the events of Google Analytics say about a page, a link or a copied text : plain functions, no Angular, so they
 * can be tried in Node. analytics.service.ts sends the events ; the GA4 tag itself is in index.html.
 *
 * Nothing here reads what a visitor types : a copied text only gives its kind, never its words.
 */
import { ENTERPRISE_ARCHITECTURES, ENTERPRISE_DATABASE_PAGES, isEnterpriseOnly } from './editions';

/** The pages people act on : a click on a link to one of them is a call to action (event cta_click). */
const KEY_PAGES = new Set(['/download', '/contact', '/enterprise', '/open-source', '/supabase-alternative/migrate', '/api-maker-one-click-install-options']);

/** Files GA4 does not count by itself (its file_download knows pdf, exe, zip, gz… but not these). */
const OWN_FILE_EXTENSIONS = new Set(['dmg', 'deb', 'rpm', 'msi', 'appimage', 'sh', 'yml', 'yaml']);

/**
 * The section of the site a route belongs to : GA4's "Content group" of each page view. Give it the path of a route of
 * app.routes.ts. Every route of one segment not named here is a feature page. The pages about something API Maker Enterprise
 * alone has are in its section, whatever their address : its features, its databases and its architectures.
 */
export function contentGroup(routePath: string): string {
    const page = routePath.split(/[?#]/)[0].replace(/^\/+|\/+$/g, '');
    const [first = '', second] = page.split('/');
    if (isEnterpriseOnly(page) || ENTERPRISE_DATABASE_PAGES.includes(`/${page}`)
        || (first === 'architectures' && ENTERPRISE_ARCHITECTURES.has(second ?? ''))) return 'Enterprise';
    switch (first) {
        case '': return 'Home';
        case 'videos':
        case 'video': return 'Videos';
        case 'architectures': return 'Architectures';
        case 'compare': return 'Comparisons';
        case 'supabase-alternative': return 'Supabase';
        case 'open-source': return 'Open source';
        case 'enterprise':
        case 'license-buy': return 'Enterprise';
        case 'rest-api': return 'Databases';
        case 'guides': return 'Guides';
        case 'download': return 'Download';
        case 'api-maker-one-click-install-options': return 'Install';
        case 'contact': return 'Contact';
        case 'benchmarks': return 'Benchmarks';
        case 'faq': return 'FAQ';
        case 'about': return 'About';
        case 'terms':
        case 'privacy-policy': return 'Legal';
        case 'platform-tree': return 'Platform tree';
        case 'features': return 'Features';
    }
    return second === undefined ? 'Features' : 'Other';
}

export interface LaunchpadFileInfo {
    file_name: string;
    download_os: string;            // macos, windows, linux
    download_arch: string;          // universal, x64, arm64
    file_format: string;            // dmg, exe, zip, deb, tar.gz
    launchpad_version: string;
}

/** A file of API Maker Launchpad (src/app/download/local-run-release.ts), from its name. */
export function launchpadFile(url: URL): LaunchpadFileInfo | null {
    const name = decodeURIComponent(url.pathname.split('/').pop() || '');
    if (!/launchpad/i.test(url.pathname) || !/\.(dmg|exe|zip|deb|tar\.gz|msi|rpm|appimage)$/i.test(name)) return null;
    const lower = name.toLowerCase();
    return {
        file_name: name,
        download_os: /mac|darwin/.test(lower) ? 'macos' : /win/.test(lower) ? 'windows' : 'linux',
        download_arch: /universal/.test(lower) ? 'universal' : /arm64|aarch64/.test(lower) ? 'arm64' : 'x64',
        file_format: lower.endsWith('.tar.gz') ? 'tar.gz' : lower.split('.').pop() || '',
        launchpad_version: (name.match(/\d+\.\d+\.\d+/) || [''])[0],
    };
}

export type LinkKind =
    | { kind: 'launchpad'; file: LaunchpadFileInfo }
    | { kind: 'demo' }
    | { kind: 'docs' }
    | { kind: 'buy' }
    | { kind: 'repo'; site: 'github' | 'docker_hub' | 'npm' }
    | { kind: 'marketplace'; cloud: 'aws' | 'azure' | 'google' }
    | { kind: 'contact'; method: 'email' | 'phone' | 'whatsapp' }
    | { kind: 'file'; name: string; extension: string }
    | { kind: 'key_page'; path: string }
    | { kind: 'other' };

/**
 * What a click on a link means. `siteHost` is the hostname of the page (a link to it is a link inside the site) ;
 * `downloadName` the download attribute of the link, for the files a page makes itself (blob: links).
 */
export function linkKind(href: string, siteHost: string, downloadName?: string | null): LinkKind {
    let url: URL;
    try {
        url = new URL(href);
    } catch {
        return { kind: 'other' };
    }
    if (url.protocol === 'mailto:') return { kind: 'contact', method: 'email' };
    if (url.protocol === 'tel:') return { kind: 'contact', method: 'phone' };

    const host = url.hostname.replace(/^www\./, '');
    if (host === 'calendly.com') return { kind: 'demo' };
    if (host === 'wa.me' || host === 'api.whatsapp.com') return { kind: 'contact', method: 'whatsapp' };
    if (host === 'docs.apimaker.dev') return { kind: 'docs' };
    // Its policies are read, not bought
    if (host === 'cloud.apimaker.dev') return url.pathname.endsWith('-policy') ? { kind: 'other' } : { kind: 'buy' };

    const file = launchpadFile(url);
    if (file) return { kind: 'launchpad', file };

    // The code and the packages, but never a file of a release (that one counts as a download)
    if (!/\/(releases\/download|raw)\//.test(url.pathname)) {
        if (host === 'github.com') return { kind: 'repo', site: 'github' };
        if (host === 'hub.docker.com') return { kind: 'repo', site: 'docker_hub' };
        if (host === 'npmjs.com') return { kind: 'repo', site: 'npm' };
    }
    if (host === 'aws.amazon.com' && url.pathname.startsWith('/marketplace')) return { kind: 'marketplace', cloud: 'aws' };
    if (host === 'azuremarketplace.microsoft.com' || host === 'marketplace.microsoft.com') return { kind: 'marketplace', cloud: 'azure' };
    if (host === 'console.cloud.google.com' && url.pathname.startsWith('/marketplace')) return { kind: 'marketplace', cloud: 'google' };

    const name = downloadName || decodeURIComponent(url.pathname.split('/').pop() || '');
    const extension = name.includes('.') ? name.split('.').pop()!.toLowerCase() : '';
    if ((downloadName && url.protocol === 'blob:') || OWN_FILE_EXTENSIONS.has(extension)) return { kind: 'file', name, extension };

    const inSite = host === siteHost.replace(/^www\./, '') || host === 'apimaker.dev';
    const path = url.pathname.replace(/\/+$/, '') || '/';
    if (inSite && KEY_PAGES.has(path)) return { kind: 'key_page', path };
    return { kind: 'other' };
}

export interface CopyKind {
    kind: 'script' | 'command' | 'checksum' | 'link' | 'json' | 'code' | 'text';
    install?: string;               // a way to install API Maker : the copy is an install command
}

/** The kind of a copied text, by its look. Launchpad first : its Linux commands run its own install.sh. */
export function copyKind(text: string): CopyKind {
    const t = text.trim();
    if (/api-maker-launchpad/i.test(t)) return { kind: 'command', install: 'launchpad_linux' };
    if (/^#!/.test(t) && /install\.sh/.test(t)) return { kind: 'script', install: 'user_data_script' };
    if (/install\.sh/.test(t)) return { kind: 'command', install: 'one_line' };
    // The image, run, pulled or composed ; docker logs or exec only look at an API Maker already there
    if (/docker\s+(run|pull)\b|docker[\s-]compose\s+(up|pull)\b|docker-compose\.yml|savainfosystems\/api-maker|^services:/m.test(t)) {
        return { kind: 'command', install: 'docker' };
    }
    if (/@sava-info-systems\/api-maker/.test(t)) return { kind: 'command', install: 'npm' };
    if (/^[a-f0-9]{64}$/i.test(t)) return { kind: 'checksum' };
    if (/^https?:\/\/\S+$/.test(t)) return { kind: 'link' };
    if (/^[[{]/.test(t)) return { kind: 'json' };
    if (/^\$?\s*(curl|sudo|docker|npm|npx|pnpm|yarn|git|wget|apt|tar|bash|sh|cd|export)\b/.test(t)) return { kind: 'command' };
    if (/[{};=<>]|^\s*(const|let|import|function|def|class|select|return)\b/im.test(t)) return { kind: 'code' };
    return { kind: 'text' };
}

/** Where an element sits : named by data-ga-location, else the navbar, the menu, the footer or its section. */
export function ctaLocation(el: Element): string {
    const named = el.closest('[data-ga-location]');
    if (named) return named.getAttribute('data-ga-location') || 'page';
    if (el.closest('.float-nav')) return 'navbar';
    if (el.closest('.nav-drawer')) return 'menu';
    if (el.closest('.site-footer')) return 'footer';
    const box = el.closest('section, header, aside');
    if (!box) return 'page';
    return box.id || box.classList[0] || box.localName;
}

/**
 * What an element says : its text as shown (innerText keeps the space between its lines), else its label (icon
 * buttons). An email address in it (a mailto link) is left out : GA4 must get none.
 */
export function ctaText(el: Element): string {
    const shown = (el as Partial<HTMLElement>).innerText ?? el.textContent ?? '';
    const text = shown.replace(/\s+/g, ' ').trim();
    return (text || el.getAttribute('aria-label') || el.getAttribute('title') || '')
        .replace(/[^\s@]+@[^\s@]+\.[a-z]{2,}/gi, '[email]')
        .slice(0, 100);
}
