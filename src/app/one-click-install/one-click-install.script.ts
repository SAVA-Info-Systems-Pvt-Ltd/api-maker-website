/*
 * The script of the page /api-maker-one-click-install-options : pasted into the user data of a new server, it runs the
 * installer of API Maker (public/v4/install.sh) at the first boot. Its settings are the AM_* variables of the installer
 * (bash install.sh --help) ; the checks below are the ones of the installer (resolve_settings, resolve_proxy,
 * resolve_domains, is_name, is_domain), so the page refuses what the installer would refuse.
 *
 * The installer runs as a service of its own (systemd-run), not inside cloud-init : the boot does not wait for it, and
 * its output has a log of its own. Run inside cloud-init (a plain curl … | bash as the user data), the installer sees
 * it (install.sh cloud_init_runs_installer) and does not wait for cloud-init, which waits for it. The StackScript of
 * Akamai Cloud (marketplace/linode/stackscript.sh) is run by init : it needs none of this.
 *
 * Seen on 7 Dec 2026, its scripts as the whole user data of virtual machines of the cloud images of Ubuntu 22.04, 24.04
 * and 26.04 (QEMU, NoCloud) : cloud-init ended 17 to 26 s after the boot, the installer ended in its unit 45 to 107 s
 * later, the admin panel answered, and the script run again stopped at once. The installer run inside cloud-init
 * instead (curl … | bash, 24.04, tests/install/e2e/run.sh userdata) : installed in 30 s, cloud-init ended 37 s after
 * the boot.
 *
 * Plain TypeScript, no Angular : it runs in Node too (ts-node), to print the scripts of every cloud.
 */

export const INSTALLER_URL = 'https://apimaker.dev/v4/install.sh';
export const PAGE_URL = 'https://apimaker.dev/api-maker-one-click-install-options';
export const INSTALL_LOG = '/var/log/api-maker-install.log';
export const STATE_FILE = '/root/config/installer.state';
export const UNIT = 'api-maker-install';

/** The command of the page for a server already running : the first line of the help of the installer. */
export const ONE_COMMAND = `curl -fsSL ${INSTALLER_URL} | sudo bash`;

export type Ssl = 'auto' | 'ip' | 'no';
export type Proxy = 'builtin' | 'caddy' | 'none';

export interface InstallSettings {
    apiDomain: string;
    panelDomain: string;
    ssl: Ssl;
    proxy: Proxy;
    version: string;
    serverName: string;
    oracleClient: boolean;
    swapMb: string;
}

export const DEFAULT_SETTINGS: InstallSettings = {
    apiDomain: '',
    panelDomain: '',
    ssl: 'auto',
    proxy: 'builtin',
    version: 'latest',
    serverName: 'primary',
    oracleClient: true,
    swapMb: '',
};

/** Where the script goes on a cloud, and what it adds there. */
export interface ScriptTarget {
    /** The cloud and its box, in the comment at the top ("\n" : one more line of comment). */
    where: string;
    /** Oracle Cloud : its images of Ubuntu let in SSH only (iptables), the script lets in the ports of API Maker. */
    openIptables?: boolean;
}

export type SettingField = keyof InstallSettings;

export interface SettingProblem {
    field: SettingField;
    text: string;
}

const DOMAIN = /^[A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?(\.[A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?)+$/;
const IPV4 = /^\d{1,3}(\.\d{1,3}){3}$/;
const NAME = /^[A-Za-z0-9_.-]{2,64}$/;
const VERSION = /^[0-9]+\.[0-9]+\.[0-9]+([-+][0-9A-Za-z.+-]+)?$/;

function domainProblem(value: string): string {
    if (!value) return '';
    if (IPV4.test(value)) return 'A domain name, not an IP address.';
    if (value.includes('/')) return 'The domain alone, without http(s):// or a path.';
    return DOMAIN.test(value) ? '' : 'Not a domain name (ex: api.example.com).';
}

/** The settings as typed : spaces out, domains in lower case, a "v" before the version out. */
export function cleanSettings(s: InstallSettings): InstallSettings {
    const version = s.version.trim().replace(/^v/, '');
    return {
        ...s,
        apiDomain: s.apiDomain.trim().toLowerCase(),
        panelDomain: s.panelDomain.trim().toLowerCase(),
        version: version || 'latest',
        serverName: s.serverName.trim() || 'primary',
        swapMb: s.swapMb.trim(),
    };
}

/** What the installer would refuse, field by field. The script leaves out a setting with a problem. */
export function settingProblems(raw: InstallSettings): SettingProblem[] {
    const s = cleanSettings(raw);
    const problems: SettingProblem[] = [];
    const add = (field: SettingField, text: string) => { if (text) problems.push({ field, text }); };

    add('apiDomain', domainProblem(s.apiDomain));
    add('panelDomain', domainProblem(s.panelDomain));
    if (s.panelDomain && !s.apiDomain) add('panelDomain', 'Give the domain of the APIs too: HTTPS starts with it.');
    if (s.apiDomain || s.panelDomain) {
        if (s.ssl !== 'auto') add('ssl', 'Domains are for HTTPS by Let\'s Encrypt: choose "With the domains" to use them.');
        if (s.proxy === 'none') add('proxy', 'HTTPS needs a web server on ports 80 and 443: choose the built-in one or Caddy.');
    }
    if (s.proxy === 'caddy' && s.apiDomain) {
        if (!s.panelDomain) add('panelDomain', 'Caddy needs a domain of its own for the admin panel.');
        else if (s.panelDomain === s.apiDomain) add('panelDomain', 'With Caddy, the admin panel needs a domain other than the one of the APIs.');
    }
    if (s.ssl === 'ip' && s.proxy !== 'builtin') add('ssl', 'HTTPS on the IP needs the built-in web server.');
    if (s.version !== 'latest' && !VERSION.test(s.version)) add('version', 'latest, or a version like 4.5.0.');
    if (!NAME.test(s.serverName)) add('serverName', "2 to 64 letters, digits, '.', '_' or '-'.");
    if (s.swapMb) {
        const mb = /^\d+$/.test(s.swapMb) ? Number(s.swapMb) : NaN;
        if (!(mb === 0 || (mb >= 512 && mb <= 65536))) add('swapMb', '0 (the swap stays as it is), or 512 to 65536.');
    }
    return problems;
}

/** The variables of the installer for these settings : only those which differ from its defaults, and no problem. */
export function installerVariables(raw: InstallSettings): [string, string][] {
    const s = cleanSettings(raw);
    const bad = new Set(settingProblems(raw).map(p => p.field));
    const vars: [string, string][] = [];
    const domains = !bad.has('apiDomain') && !bad.has('panelDomain') && !bad.has('ssl') && !bad.has('proxy');
    if (domains && s.apiDomain) vars.push(['AM_API_DOMAIN', s.apiDomain]);
    if (domains && s.apiDomain && s.panelDomain) vars.push(['AM_PANEL_DOMAIN', s.panelDomain]);
    // The IP of a new server is known once it runs : the domains cannot point to it before. Let's Encrypt issues the
    // certificates once they do.
    if (domains && s.apiDomain) vars.push(['AM_SKIP_DNS_CHECK', 'yes']);
    if (!bad.has('ssl') && s.ssl !== 'auto') vars.push(['AM_SSL', s.ssl]);
    if (!bad.has('proxy') && s.proxy !== 'builtin') vars.push(['AM_PROXY', s.proxy]);
    if (!bad.has('version') && s.version !== 'latest') vars.push(['AM_VERSION', s.version]);
    if (!bad.has('serverName') && s.serverName !== 'primary') vars.push(['AM_SERVER_NAME', s.serverName]);
    if (!s.oracleClient) vars.push(['AM_ORACLE_CLIENT', 'no']);
    if (!bad.has('swapMb') && s.swapMb) vars.push(['AM_SWAP_MB', String(Number(s.swapMb))]);
    return vars;
}

/** The ports API Maker answers on from outside : 80 and 443, or its own ports without a web server in front. */
export function publicPorts(raw: InstallSettings): number[] {
    const s = cleanSettings(raw);
    return s.proxy === 'none' ? [38246, 4626] : [80, 443];
}

/** The script to paste into the user data of a new server. Every value in it passed the checks above. */
export function userDataScript(target: ScriptTarget, settings: InstallSettings): string {
    const vars = installerVariables(settings);
    const ports = publicPorts(settings).join(',');
    const lines = [
        '#!/bin/bash',
        '# API Maker on a new Ubuntu 22.04, 24.04 or 26.04 server, from its user data.',
        ...target.where.split('\n').map(line => `# ${line}`),
        `# ${PAGE_URL}`,
        '#',
        '# The official installer runs as a service of its own: the boot does not wait for it.',
        `# Follow it over SSH: tail -f ${INSTALL_LOG}`,
        '',
        '# Installed already: nothing to do (some clouds run this script at every boot).',
        `grep -qs '^state=installed' ${STATE_FILE} && exit 0`,
        '',
    ];
    if (target.openIptables) {
        lines.push(
            `# The images of Ubuntu of Oracle Cloud let in SSH only: let in ports ${ports.replace(',', ' and ')} too.`,
            '# (Allow them in the security list of the subnet as well.)',
            'if command -v iptables >/dev/null; then',
            `    iptables -C INPUT -p tcp -m multiport --dports ${ports} -j ACCEPT 2>/dev/null ||`,
            `        iptables -I INPUT -p tcp -m multiport --dports ${ports} -j ACCEPT`,
            '    command -v netfilter-persistent >/dev/null && netfilter-persistent save',
            'fi',
            '',
        );
    }
    lines.push(
        'curl -fsSL --retry 10 --retry-delay 3 --retry-all-errors \\',
        `    -o /root/install.sh ${INSTALLER_URL} || exit 1`,
        `(umask 077 && touch ${INSTALL_LOG})`,
        `systemd-run --unit=${UNIT} --collect \\`,
        '    --setenv=HOME=/root \\',
        ...vars.map(([name, value]) => `    --setenv=${name}=${value} \\`),
        `    --property=StandardOutput=append:${INSTALL_LOG} \\`,
        `    --property=StandardError=append:${INSTALL_LOG} \\`,
        '    /bin/bash /root/install.sh',
        '',
    );
    return lines.join('\n');
}
