import { DOCUMENT, NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FooterComponent } from '../footer/footer.component';
import { AnalyticsService } from '../shared/analytics.service';
import { SeoService } from '../shared/seo.service';
import { CLOUDS, Cloud, CloudId, CloudMark, LINODE_STACKSCRIPT_URL } from './one-click-install.clouds';
import {
    DEFAULT_SETTINGS, INSTALLER_URL, INSTALL_LOG, InstallSettings, ONE_COMMAND, Proxy, SettingField, Ssl,
    installerVariables, publicPorts, settingProblems, userDataScript,
} from './one-click-install.script';

/*
 * API Maker on the cloud a person already uses : the StackScript of Akamai Cloud (one click), a script for the user
 * data of the other clouds (one paste), the installer itself over SSH on any Ubuntu server (one line), and the official
 * Docker image (one image). The first three run the installer of public/v4/install.sh ; its facts (what it installs,
 * the 7-day trial, the minimum server) are the ones of its help and of the StackScript
 * (marketplace/linode/description.txt). The facts of the image are the ones of its page on Docker Hub
 * (api_maker_be_rust/scripts/release/docker/README.md) and of the docs (getting-started/install-with-docker.md). The
 * clouds are in one-click-install.clouds.ts, the script in one-click-install.script.ts.
 */

interface Way {
    icon: string;
    title: string;
    who: string;
    text: string;
}

interface Inside {
    icon: string;
    title: string;
    text: string;
}

interface Field {
    label: string;
    value: string;
}

interface Faq {
    q: string;
    a: string;
}

interface Labelled {
    icon: string;
    label: string;
    value: string;
}

interface DockerTab {
    id: string;
    label: string;
    icon: string;
    title: string;
    lines: string[];
}

/** A line of a terminal : a command after its prompt, the rest of a command, a comment, or a blank line. */
interface TermLine {
    prompt: boolean;
    code: string;
    comment: string;
}

const WAYS: Way[] = [
    {
        icon: 'fa-solid fa-hand-pointer',
        title: 'One click',
        who: 'Akamai Cloud (Linode)',
        text: 'The StackScript of API Maker waits in Cloud Manager. Choose a plan, fill in the fields you need, press Create Linode.',
    },
    {
        icon: 'fa-solid fa-paste',
        title: 'One paste',
        who: 'AWS, Azure, Google Cloud and 7 more',
        text: 'Paste our script into the user data box of the page that creates the server. The server installs API Maker on its first boot.',
    },
    {
        icon: 'fa-solid fa-terminal',
        title: 'One line',
        who: 'Any VPS with Ubuntu',
        text: 'Already have a server? Sign in over SSH and paste one line: sudo runs the installer as root.',
    },
    {
        icon: 'fa-brands fa-docker',
        title: 'One image',
        who: 'Any Linux server with Docker',
        text: 'Pull the official image from Docker Hub. Docker Compose starts API Maker and its Redis. Your data stays in a folder of the server.',
    },
];

// The one line : what it does, in order (the help of install.sh, and its log in the hero)
const LINE_FLOW: Inside[] = [
    {
        icon: 'fa-solid fa-download',
        title: 'Downloads the installer',
        text: 'install.sh, from apimaker.dev, straight into bash. Read it first if you like.',
    },
    {
        icon: 'fa-solid fa-stethoscope',
        title: 'Checks the server',
        text: 'Ubuntu, the processor, the cores and the memory. A server with API Maker on it already is refused.',
    },
    {
        icon: 'fa-solid fa-layer-group',
        title: 'Installs all at once',
        text: 'Swap and kernel settings, Docker, Redis, the Oracle Instant Client and API Maker, side by side.',
    },
    {
        icon: 'fa-solid fa-key',
        title: 'Hands you the keys',
        text: 'The URL of the admin panel and its default users, at the end of its output.',
    },
];

// The server the one line needs (bash install.sh --help) ; {ports} : the ports API Maker answers on
const LINE_NEEDS: Labelled[] = [
    { icon: 'fa-brands fa-ubuntu', label: 'Ubuntu', value: '22.04, 24.04 or 26.04 LTS' },
    { icon: 'fa-solid fa-microchip', label: 'Processor', value: 'x86-64 or ARM64' },
    { icon: 'fa-solid fa-memory', label: 'Size', value: '1 GB of memory, 20 GB of disk or more' },
    { icon: 'fa-solid fa-user-shield', label: 'User', value: 'root, or a user with sudo' },
    { icon: 'fa-solid fa-door-open', label: 'Ports', value: '{ports} open to the internet' },
    { icon: 'fa-solid fa-broom', label: 'State', value: 'Fresh, without API Maker on it' },
];

// The official image (api_maker_be_rust/scripts/release/docker : README.md is its page on Docker Hub)
const DOCKER_IMAGE = 'savainfosystems/api-maker';
const DOCKER_HUB_URL = `https://hub.docker.com/r/${DOCKER_IMAGE}`;
const DOCKER_DOCS_URL = 'https://docs.apimaker.dev/v4/docs/getting-started/install-with-docker.html';
const DOCKER_MARK: CloudMark = { icon: 'fa-brands fa-docker', bg: '#1d63ed' };

const DOCKER_FACTS: Labelled[] = [
    { icon: 'fa-solid fa-microchip', label: 'Processors', value: 'linux/amd64 and linux/arm64, under one tag' },
    { icon: 'fa-solid fa-code-branch', label: 'Versions', value: 'Every version after 4.5.0, its betas too' },
    { icon: 'fa-solid fa-plug', label: 'Ports', value: '38246 the APIs and web sockets, 4626 the admin panel' },
    { icon: 'fa-solid fa-folder-open', label: 'Your data', value: '/var/lib/api-maker, a folder of the server' },
    { icon: 'fa-solid fa-box-open', label: 'Inside', value: 'Debian 13 slim, gcc and PHP 8.4 for native APIs' },
    { icon: 'fa-solid fa-fingerprint', label: 'Every tag', value: 'An SBOM and a provenance attestation' },
];

const DOCKER_TAGS: { tags: string[]; text: string }[] = [
    { tags: ['4', 'latest'], text: 'The newest release of v4' },
    { tags: ['4.8'], text: 'The newest fix of 4.8' },
    { tags: ['4.8.0'], text: 'One release. It never moves.' },
    { tags: ['beta'], text: 'Prereleases. Never latest.' },
];

const DOCKER_TABS: DockerTab[] = [
    {
        id: 'compose',
        label: 'Compose',
        icon: 'fa-solid fa-layer-group',
        title: 'root@server:/opt/api-maker',
        lines: [
            '# API Maker and its Redis, on a Linux server with Docker',
            'mkdir -p /opt/api-maker && cd /opt/api-maker',
            'curl -fsSLO https://apimaker.dev/v4/docker-compose.yml',
            'docker compose up -d',
            '',
            '# The admin panel: http://<the address of the server>:4626',
        ],
    },
    {
        id: 'run',
        label: 'docker run',
        icon: 'fa-solid fa-play',
        title: 'root@server:~',
        lines: [
            '# Redis first: a password of its own, on 127.0.0.1 and docker0',
            'mkdir -p /var/lib/api-maker-redis && cd /var/lib/api-maker-redis',
            '(umask 077',
            ' [ -s password ] || LC_ALL=C tr -dc A-Za-z0-9 </dev/urandom | head -c 32 >password',
            ` bridge=$(ip -4 -o addr show docker0 | awk '{ sub(/\\/.*/, "", $4); print $4 }')`,
            ` printf 'requirepass %s\\nbind 127.0.0.1 -%s\\n' "$(cat password)" "$bridge" >api-maker.conf)`,
            'docker run -d --name api-maker-redis --network host --restart unless-stopped \\',
            '  -v /var/lib/api-maker-redis:/data redis:7.4-alpine redis-server /data/api-maker.conf --port 7479',
            '',
            '# Then API Maker, with the password of Redis',
            'docker run -d --name api-maker --network host --restart unless-stopped \\',
            '  -v /var/lib/api-maker:/var/lib/api-maker \\',
            '  -v /var/lib/api-maker-redis:/var/lib/api-maker-redis:ro \\',
            '  -e AM_REDIS_PASSWORD_FILE=/var/lib/api-maker-redis/password \\',
            '  -v /var/run/docker.sock:/var/run/docker.sock \\',
            `  ${DOCKER_IMAGE}:4`,
        ],
    },
    {
        id: 'upgrade',
        label: 'Upgrade',
        icon: 'fa-solid fa-arrow-up',
        title: 'root@server:/opt/api-maker',
        lines: [
            '# A new version is a new image. Your data stays in /var/lib/api-maker,',
            '# and its SQLite files are copied into backups/ before the new version opens them.',
            'cd /opt/api-maker',
            'docker compose pull',
            'docker compose up -d',
            '',
            `# To stay on one version, name it in docker-compose.yml: ${DOCKER_IMAGE}:4.8.0`,
        ],
    },
    {
        id: 'inside',
        label: 'Look inside',
        icon: 'fa-solid fa-magnifying-glass',
        title: 'root@server:~',
        lines: [
            'docker logs -f api-maker          # what API Maker says',
            'docker exec api-maker docker ps   # the sandboxes of API Maker',
            'docker exec -it api-maker sh      # a shell in the container',
        ],
    },
];

// What the container needs (the README of the image : What the container needs)
const DOCKER_NEEDS: { icon: string; title: string; code: string; text: string }[] = [
    {
        icon: 'fa-solid fa-network-wired',
        title: 'The network of the server',
        code: '--network host',
        text: 'API Maker reaches its sandboxes on 127.0.0.1. The license is bound to the network cards of the server.',
    },
    {
        icon: 'fa-brands fa-docker',
        title: 'The Docker socket',
        code: '/var/run/docker.sock',
        text: 'API Maker starts the sandboxes where the code of your APIs runs.',
    },
    {
        icon: 'fa-solid fa-hard-drive',
        title: 'One folder, same path',
        code: '/var/lib/api-maker',
        text: 'Everything that lasts. The same path inside and outside: the sandboxes get the uploads by their path.',
    },
    {
        icon: 'fa-solid fa-bolt',
        title: 'A Redis',
        code: '127.0.0.1:7479',
        text: 'The Compose file runs one with a password, for the server and its sandboxes. With ufw on: ufw allow in on docker0 to any port 7479 proto tcp.',
    },
];

/** The lines of a terminal, for their colours : the prompt before a command, the comment after it. */
function termLines(lines: string[]): TermLine[] {
    return lines.map(line => {
        if (!line.trim()) return { prompt: false, code: '', comment: '' };
        if (line.trimStart().startsWith('#')) return { prompt: false, code: '', comment: line };
        const at = line.search(/\s+# /);
        const code = at < 0 ? line : line.slice(0, at);
        const comment = at < 0 ? '' : line.slice(at);
        return { prompt: !line.startsWith(' '), code, comment };
    });
}

// What the installer puts on the server (bash install.sh --help, and the StackScript's description)
const INSIDE: Inside[] = [
    {
        icon: 'fa-solid fa-rocket',
        title: 'API Maker, run by systemd',
        text: 'The service api_maker_be starts with the server. API Maker keeps its own data in SQLite: no database to install for it.',
    },
    {
        icon: 'fa-solid fa-lock',
        title: 'HTTPS on ports 80 and 443',
        text: 'API Maker\'s built-in web server answers in front, or Caddy if you choose it. Certificates come from Let\'s Encrypt when you give a domain.',
    },
    {
        icon: 'fa-brands fa-docker',
        title: 'Docker for your code',
        text: 'Your custom APIs, hooks and schedulers run in Docker sandboxes, in TypeScript, Python, PHP, C#, Go, Rust, Java or Kotlin.',
    },
    {
        icon: 'fa-solid fa-bolt',
        title: 'Redis, for the server only',
        text: 'Redis runs in Docker and answers on 127.0.0.1 alone, with a password of its own.',
    },
    {
        icon: 'fa-solid fa-database',
        title: 'Oracle Instant Client',
        text: 'Ready for Oracle databases, downloaded from Oracle. Turn it off in the settings if you do not use Oracle.',
    },
    {
        icon: 'fa-solid fa-gauge-high',
        title: 'Swap and kernel settings',
        text: 'Swap of 2 GB a core, 16 GB at most, and network settings of the kernel for many WebSocket clients.',
    },
];

// The fields of the StackScript (marketplace/linode/stackscript.sh), as Cloud Manager shows them
const STACKSCRIPT_FIELDS: Field[] = [
    { label: 'License key', value: 'Empty: the free 7-day trial' },
    { label: 'Domain of the APIs', value: 'HTTPS by Let\'s Encrypt' },
    { label: 'Domain of the admin panel', value: 'Empty: the domain of the APIs' },
    { label: 'Domain of the web sockets', value: 'Empty: the domain of the APIs' },
    { label: 'HTTPS', value: 'auto, ip or no' },
    { label: 'Web server on ports 80 and 443', value: 'builtin, caddy or none' },
    { label: 'Version of API Maker', value: 'latest' },
    { label: 'Name of this server', value: 'primary' },
    { label: 'Oracle Instant Client', value: 'yes' },
    { label: 'Swap in MB', value: 'Empty: 2 GB a core' },
];

// Questions of the page : shown word for word, and given to search engines as FAQPage
const FAQS: Faq[] = [
    {
        q: 'Does the one-click install cost anything?',
        a: 'The StackScript, the script and the installer are free. Your cloud bills you for the server. API Maker runs for 7 '
            + 'days without a license key: no card, nothing to request. After them, it needs one license per server.',
    },
    {
        q: 'Which servers can I use?',
        a: 'A fresh server with Ubuntu 22.04, 24.04 or 26.04 LTS, on x86-64 or ARM64, with 1 GB of memory and 20 GB of disk at '
            + 'least. The installer refuses a server where API Maker is installed already.',
    },
    {
        q: 'I already have a VPS with Ubuntu. How do I install API Maker on it?',
        a: `Sign in over SSH and paste one line: ${ONE_COMMAND}. The installer asks nothing. Its settings go between `
            + `sudo and bash, like curl -fsSL ${INSTALLER_URL} | sudo AM_API_DOMAIN=api.example.com bash, and the header `
            + 'of install.sh lists them all. It works on a VPS of any provider.',
    },
    {
        q: 'Can I run API Maker with Docker?',
        a: `Yes. The official image is ${DOCKER_IMAGE} on Docker Hub, for linux/amd64 and linux/arm64. On a Linux server with `
            + 'Docker 24 or newer and Compose v2, docker compose up -d starts API Maker and its Redis. Your data stays in '
            + '/var/lib/api-maker. To upgrade, run docker compose pull, then docker compose up -d.',
    },
    {
        q: 'How long does it take?',
        a: 'Two to three minutes from Create, in our tests on a 1 GB Linode. The server boots, then the installer does its work '
            + 'in parallel: Docker, Redis, the web server and API Maker.',
    },
    {
        q: 'Why is the license key not in the script?',
        a: 'Your cloud keeps the user data with the server, and on many clouds any program on the server can read it back. Paste '
            + 'the key in the admin panel instead: Licenses, then Set Key. Nothing is lost while you wait: the 7-day trial runs.',
    },
    {
        q: 'Can I use my own domain?',
        a: 'Yes. Give the domain of the APIs, and one for the admin panel if you like, in the settings of the script or the '
            + 'fields of the StackScript. Point their A records to the IP of the server: HTTPS by Let\'s Encrypt starts once they '
            + 'do. Without a domain, API Maker answers on http://<IP of the server>.',
    },
    {
        q: 'How do I upgrade API Maker later?',
        a: 'From the admin panel: Deploy API Maker. There is no new server to make and no script to run again. With the '
            + 'Docker image, a new version is a new image: docker compose pull, then docker compose up -d.',
    },
    {
        q: 'My cloud is not in the list. Can I still use it?',
        a: 'Yes. Most clouds have a box for a script on the page that creates a server, under a name of their own: User data, '
            + 'Cloud-init, Cloud config, Startup script or Custom data. The same script works there. No such box? Paste the '
            + 'one line over SSH.',
    },
    {
        q: 'Something went wrong. Where do I look?',
        a: `Read ${INSTALL_LOG}, or /var/log/stackscript.log on Akamai Cloud. The installer keeps its own logs in `
            + '/root/logs/install. Run the script again as root: an installation which did not end is done again, and the '
            + 'secrets it made stay. With Docker: docker logs -f api-maker.',
    },
];

// The hero : the log of a new server, from the script of this page (a virtual machine of Ubuntu 24.04, 7 Dec 2026),
// shortened, its address a documentation one (kinds : head, ok, dim, url, done)
const HERO_LINES: { kind: string; text: string }[] = [
    { kind: 'head', text: '———— API Maker v4 installer ————' },
    { kind: 'ok', text: '✅  Ubuntu 24.04 (noble), aarch64, 2 cores, 1955 MB of memory' },
    { kind: 'head', text: '———— Installation : everything at once ————' },
    { kind: 'dim', text: '⏳  Swap and kernel, Docker, Packages, API Maker, Redis…' },
    { kind: 'ok', text: '✅  Swap and kernel : 4000 MB of swap (0 s)' },
    { kind: 'ok', text: '✅  Packages : unzip pigz (55 s)' },
    { kind: 'ok', text: '✅  API Maker 4.5.0 : downloaded, checked, ready (70 s)' },
    { kind: 'ok', text: '✅  Oracle Instant Client : /opt/oracle/instantclient (97 s)' },
    { kind: 'ok', text: '✅  Docker 29.10.1 : installed (99 s)' },
    { kind: 'url', text: '   Admin panel     http://203.0.113.10' },
    { kind: 'done', text: '🍻  Installed in 107 seconds.' },
];

const SETTING_IDS: Record<SettingField, string> = {
    apiDomain: 'oc-set-api',
    panelDomain: 'oc-set-panel',
    ssl: 'oc-set-ssl',
    proxy: 'oc-set-proxy',
    version: 'oc-set-version',
    serverName: 'oc-set-name',
    oracleClient: 'oc-set-oracle',
    swapMb: 'oc-set-swap',
};

@Component({
    selector: 'app-one-click-install',
    standalone: true,
    imports: [FooterComponent, NgTemplateOutlet, RouterLink],
    templateUrl: './one-click-install.component.html',
    styleUrl: './one-click-install.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OneClickInstallComponent {
    private readonly document = inject(DOCUMENT);
    private readonly analytics = inject(AnalyticsService);

    readonly linodeUrl = LINODE_STACKSCRIPT_URL;
    readonly installerUrl = INSTALLER_URL;
    readonly installLog = INSTALL_LOG;
    readonly oneCommand = ONE_COMMAND;
    readonly ways = WAYS;
    readonly inside = INSIDE;
    readonly lineFlow = LINE_FLOW;
    readonly lineNeeds = LINE_NEEDS;
    readonly fields = STACKSCRIPT_FIELDS;
    readonly faqs = FAQS;
    readonly heroLines = HERO_LINES;
    readonly clouds = CLOUDS;
    readonly ids = SETTING_IDS;
    // The clouds of the hero : the ones a visitor knows first, then the image of Docker Hub
    readonly heroMarks: { id: string; tile: string; mark: CloudMark }[] = [
        ...CLOUDS.filter(cloud => ['aws', 'azure', 'gcp', 'digitalocean', 'hetzner', 'linode'].includes(cloud.id)),
        { id: 'docker', tile: 'Docker', mark: DOCKER_MARK },
    ];

    readonly dockerImage = DOCKER_IMAGE;
    readonly dockerHubUrl = DOCKER_HUB_URL;
    readonly dockerTagsUrl = `${DOCKER_HUB_URL}/tags`;
    readonly dockerDocsUrl = DOCKER_DOCS_URL;
    readonly dockerPull = `docker pull ${DOCKER_IMAGE}:4`;
    readonly dockerFacts = DOCKER_FACTS;
    readonly dockerTags = DOCKER_TAGS;
    readonly dockerNeeds = DOCKER_NEEDS;
    readonly dockerTabs = DOCKER_TABS;
    readonly dockerTabId = signal(DOCKER_TABS[0].id);
    readonly dockerTab = computed(() => DOCKER_TABS.find(tab => tab.id === this.dockerTabId()) ?? DOCKER_TABS[0]);
    readonly dockerLines = computed(() => termLines(this.dockerTab().lines));
    readonly dockerText = computed(() => this.dockerTab().lines.join('\n') + '\n');

    readonly sslChoices: { value: Ssl; label: string }[] = [
        { value: 'auto', label: 'With the domains' },
        { value: 'ip', label: 'On the IP' },
        { value: 'no', label: 'No' },
    ];
    readonly proxyChoices: { value: Proxy; label: string }[] = [
        { value: 'builtin', label: 'Built-in' },
        { value: 'caddy', label: 'Caddy' },
        { value: 'none', label: 'None' },
    ];

    readonly cloudId = signal<CloudId>('linode');
    readonly cloud = computed<Cloud>(() => CLOUDS.find(cloud => cloud.id === this.cloudId()) ?? CLOUDS[0]);
    readonly settings = signal<InstallSettings>({ ...DEFAULT_SETTINGS });
    readonly settingsOpen = signal(false);
    readonly lineSettingsOpen = signal(false);
    readonly copied = signal('');
    private copyTimer?: ReturnType<typeof setTimeout>;

    readonly problems = computed(() => settingProblems(this.settings()));
    /** The settings which differ from the defaults : the count on the button that opens them. */
    readonly changed = computed(() => {
        const s = this.settings();
        return (Object.keys(DEFAULT_SETTINGS) as SettingField[])
            .filter(key => String(s[key]).trim() !== String(DEFAULT_SETTINGS[key])).length;
    });
    readonly script = computed(() => {
        const cloud = this.cloud();
        return userDataScript(cloud.target ?? CLOUDS[CLOUDS.length - 1].target!, this.settings());
    });
    readonly portsText = computed(() => publicPorts(this.settings()).join(' and '));
    /** The script line by line : its comments and its settings stand out. */
    readonly scriptLines = computed(() => this.script().replace(/\n$/, '').split('\n').map(text => ({
        text,
        kind: text.trimStart().startsWith('#') ? 'comment' : text.includes('--setenv=AM_') ? 'var' : '',
    })));

    /**
     * The settings of the one line : the variables of the script, before bash. Not AM_SKIP_DNS_CHECK : the server runs
     * already, its domains can point to it before, and the installer checks they do.
     */
    readonly lineVars = computed(() => installerVariables(this.settings()).filter(([name]) => name !== 'AM_SKIP_DNS_CHECK'));
    readonly oneLine = computed(() => {
        const vars = this.lineVars().map(([name, value]) => `${name}=${value} `).join('');
        return `curl -fsSL ${INSTALLER_URL} | sudo ${vars}bash`;
    });
    /** The one line in pieces, for their colours (kinds : cmd, flag, url, op, var, val, arg). */
    readonly lineTokens = computed(() => [
        { kind: 'cmd', text: 'curl' },
        { kind: 'flag', text: ' -fsSL ' },
        { kind: 'url', text: INSTALLER_URL },
        { kind: '', text: ' ' },
        { kind: 'op', text: '|' },
        { kind: '', text: ' ' },
        { kind: 'cmd', text: 'sudo' },
        { kind: '', text: ' ' },
        ...this.lineVars().flatMap(([name, value]) => [
            { kind: 'var', text: `${name}=` },
            { kind: 'val', text: value },
            { kind: '', text: ' ' },
        ]),
        { kind: 'cmd', text: 'bash' },
    ]);

    constructor() {
        inject(SeoService).set({
            title: 'API Maker one-click install options: AWS, Azure, Google Cloud, Akamai, any Ubuntu VPS and Docker',
            description: 'Install API Maker in one click on Akamai Cloud, with user data on AWS, Azure or Google Cloud, with one line on Ubuntu, or with Docker. Free for 7 days.',
            path: '/api-maker-one-click-install-options',
            crumbs: [{ name: 'One-click install', path: '/api-maker-one-click-install-options' }],
            faqs: FAQS,
        });
    }

    markStyle(mark: CloudMark): string {
        return `background: ${mark.bg}; color: ${mark.fg ?? '#ffffff'}`;
    }

    /** A text of a cloud with its ports : 80 and 443, or the ports of API Maker without a web server in front. */
    withPorts(text: string): string {
        return text.replace(/\{ports\}/g, this.portsText());
    }

    pick(id: CloudId): void {
        this.cloudId.set(id);
        this.analytics.event('cloud_select', { cloud_name: id });
    }

    /** From the cards of the three ways : the cloud, then its steps. */
    pickAndGo(id: CloudId): void {
        this.pick(id);
        this.scrollTo('oc-clouds');
    }

    problemOf(field: SettingField): string {
        return this.problems().find(problem => problem.field === field)?.text ?? '';
    }

    setText(field: 'apiDomain' | 'panelDomain' | 'version' | 'serverName' | 'swapMb', event: Event): void {
        const value = (event.target as HTMLInputElement).value;
        this.settings.update(s => ({ ...s, [field]: value }));
    }

    setSsl(value: Ssl): void {
        this.settings.update(s => ({ ...s, ssl: value }));
    }

    setProxy(value: Proxy): void {
        this.settings.update(s => ({ ...s, proxy: value }));
    }

    setOracle(value: boolean): void {
        this.settings.update(s => ({ ...s, oracleClient: value }));
    }

    resetSettings(): void {
        this.settings.set({ ...DEFAULT_SETTINGS });
    }

    /** The tabs of the Docker terminal : a click, or the arrow keys, Home and End once one has the focus. */
    pickDockerTab(id: string): void {
        this.dockerTabId.set(id);
    }

    dockerTabKey(event: KeyboardEvent): void {
        const keys: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };
        const at = DOCKER_TABS.findIndex(tab => tab.id === this.dockerTabId());
        let next = -1;
        if (event.key in keys) next = (at + keys[event.key] + DOCKER_TABS.length) % DOCKER_TABS.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = DOCKER_TABS.length - 1;
        if (next < 0) return;
        event.preventDefault();
        this.dockerTabId.set(DOCKER_TABS[next].id);
        this.document.getElementById(`oc-docker-tab-${DOCKER_TABS[next].id}`)?.focus();
    }

    scrollTo(id: string): void {
        this.document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    copy(text: string, key: string): void {
        const done = () => {
            this.copied.set(key);
            clearTimeout(this.copyTimer);
            this.copyTimer = setTimeout(() => this.copied.set(''), 1600);
        };
        const clipboard = this.document.defaultView?.navigator.clipboard;
        if (clipboard) {
            clipboard.writeText(text).then(done, () => this.copyByTextarea(text) && done());
        } else if (this.copyByTextarea(text)) {
            done();
        }
    }

    /** The script as a file, for clouds which take a file (and to keep it). */
    download(): void {
        const view = this.document.defaultView;
        if (!view) return;
        const url = view.URL.createObjectURL(new Blob([this.script()], { type: 'text/x-shellscript' }));
        const link = this.document.createElement('a');
        link.href = url;
        link.download = 'api-maker-user-data.sh';
        this.document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => view.URL.revokeObjectURL(url), 1000);
    }

    /** Where the clipboard API is refused (plain HTTP, an embedded browser) : the old way, as app.component.ts does. */
    private copyByTextarea(text: string): boolean {
        const ta = this.document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        this.document.body.appendChild(ta);
        ta.select();
        const ok = this.document.execCommand('copy');
        this.document.body.removeChild(ta);
        return ok;
    }
}
