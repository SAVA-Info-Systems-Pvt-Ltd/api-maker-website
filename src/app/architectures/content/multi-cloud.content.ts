import { ArchInfo } from '../architecture.types';
import { capacityText } from '../../shared/benchmark';
import { V_LAUNCHPAD_CLOUD_MODE } from '../../videos/data/videos/launchpad-cloud-mode';
import { V_LAUNCHPAD_DAY_TWO } from '../../videos/data/videos/launchpad-day-two';

export const MULTI_CLOUD_INFO: ArchInfo = {
    slug: 'multi-cloud',
    level: 4,
    name: 'Multi-cloud',
    tagline: 'The same API Maker on VPS of several providers, joined by encrypted tunnels. No provider can take you down.',
    summary: 'Run API Maker on plain VPS of two or three providers at once. DNS spreads the users over the sites, WireGuard joins '
        + 'their private networks, and the databases keep a copy on every site. Lose a provider, or leave one, without downtime.',
    icon: 'fa-cloud',
    servers: '12+ VPS',
    capacity: capacityText(4, 4),
    bestFor: ['No vendor lock-in', 'Provider outages', 'Hybrid and on-premises', 'Changing providers'],
    metaTitle: 'Multi-Cloud API Maker – One Deployment, Several VPS Providers',
    metaDescription: 'Run API Maker across VPS providers: WireGuard between sites, a MongoDB replica set and a Redis Cluster over '
        + 'three sites, and failover when a provider is lost.',
    traits: { scaleOut: true, noSpof: true, dataTier: true, nearUsers: false, multiCloud: true, isolation: false },
    benefits: [
        {
            icon: 'fa-unlock',
            title: 'No lock-in',
            text: 'Plain VPS and open source software on every site: any provider that rents a Linux server can host one.',
        },
        {
            icon: 'fa-cloud-bolt',
            title: 'Survives a provider',
            text: 'A whole provider can go dark: the other sites keep the majority, elect a primary and carry the traffic.',
        },
        {
            icon: 'fa-lock',
            title: 'Private by design',
            text: 'Sites talk only through WireGuard tunnels. No database port is ever open to the internet.',
        },
        {
            icon: 'fa-right-left',
            title: 'Move at your pace',
            text: 'Add a site at a new provider, let it copy the data, then retire the old one. No export, no import.',
        },
        {
            icon: 'fa-building',
            title: 'Hybrid too',
            text: 'A site can be your own data center: keep databases on premises and serve them through the same APIs.',
        },
        {
            icon: 'fa-tags',
            title: 'Each provider for its strength',
            text: 'Cheap compute from one, fast disks from another. Mix them by what they do best and what they cost.',
        },
    ],
    serverRoles: [
        {
            role: 'Caddy load balancers',
            count: '×1 per serving site',
            icon: 'fa-lock',
            cpu: '2 vCPU',
            ram: '2 GB',
            disk: '20 GB SSD',
            runs: ['Caddy: HTTPS and WSS, for the API servers of its site'],
            ports: ['443 and 80: from the internet'],
        },
        {
            role: 'API servers',
            count: '×2+ per serving site',
            icon: 'fa-server',
            cpu: '4 – 8 vCPU',
            ram: '8 – 16 GB',
            disk: '40 GB SSD',
            runs: ['API Maker, run by systemd, the same .env on every site', 'Reads from the nearest MongoDB member'],
            ports: ['38246 (APIs and WebSockets) and 4626 (admin panel): from the Caddy of its site'],
        },
        {
            role: 'Data servers',
            count: '×1 per site, 3 sites',
            icon: 'fa-leaf',
            cpu: '4 vCPU',
            ram: '16 GB',
            disk: '200 GB NVMe',
            runs: ['A MongoDB member of rs0', 'A Redis master, and the replica of another site\'s master'],
            ports: ['27017, 6379 – 6380, 16379 – 16380: private network only'],
            note: 'Three sites, not two: with two, losing either one also loses the majority.',
        },
        {
            role: 'WireGuard gateways',
            count: '×1 per site',
            icon: 'fa-lock',
            cpu: '1 vCPU',
            ram: '1 GB',
            disk: '10 GB SSD',
            runs: ['WireGuard, routing its site to the others', 'Can share a VPS with the load balancer'],
            ports: ['51820/udp: from the other gateways only'],
        },
    ],
    snippets: [
        {
            title: 'Every API server, on every site',
            file: '.env',
            code: [
                'am__serverName="site1-api-1"   # site and server, to find it in the dashboards',
                '',
                '# Private addresses of the three sites, reached through the tunnels',
                'am__mongo_db_connection="mongodb://api_maker:***@10.10.1.20:27017,10.10.2.20:27017,10.10.3.20:27017/api_maker_db?authSource=admin&replicaSet=rs0"',
                'am__redisInternal=\'{"nodes": [{host: "10.10.1.21", port: 6379, pass: "***"}, {host: "10.10.2.21", port: 6379, pass: "***"}, {host: "10.10.3.21", port: 6379, pass: "***"}]}\'',
                'am__redisExternal=\'{"nodes": [{host: "10.10.1.21", port: 6379, pass: "***"}, {host: "10.10.2.21", port: 6379, pass: "***"}, {host: "10.10.3.21", port: 6379, pass: "***"}]}\'',
            ].join('\n'),
        },
        {
            title: 'Gateway of site 1',
            file: '/etc/wireguard/wg0.conf',
            lang: 'text',
            code: [
                '[Interface]',
                'Address = 10.10.1.1/24',
                'ListenPort = 51820',
                'PrivateKey = ***',
                '',
                '[Peer]                                   # gateway of site 2, the way to site 3 too',
                'PublicKey = ***',
                'Endpoint = 192.0.2.30:51820',
                'AllowedIPs = 10.10.2.0/24, 10.10.3.0/24',
                'PersistentKeepalive = 25',
            ].join('\n'),
            note: 'The machines of each site route 10.10.0.0/16 through their gateway.',
        },
        {
            title: 'Instance of your data: reads from the nearest member',
            file: 'connection string',
            lang: 'text',
            code: 'mongodb://app:***@10.10.1.20:27017,10.10.2.20:27017,10.10.3.20:27017/shop?replicaSet=rs0&readPreference=nearest',
            note: 'Nearest reads can be a moment behind the primary. Leave readPreference out where a read must see the latest write.',
        },
    ],
    tradeoffs: [
        'Writes cross providers to reach the primary: keep the sites a few milliseconds apart.',
        'Most providers bill the traffic leaving their network, and replication adds to it.',
        'Three sites are needed for a majority: two sites alone cannot tell a lost provider from a lost tunnel.',
        'More moving parts: tunnels, DNS health checks and several providers to keep patched and paid.',
    ],
    next: { slug: 'geo-routing', why: 'Your users are spread over continents, and each of them should reach a site near them.' },
    videos: [V_LAUNCHPAD_CLOUD_MODE, V_LAUNCHPAD_DAY_TWO],
    faqs: [
        {
            q: 'Can one of the sites be my own data center?',
            a: 'Yes. A site is any set of Linux machines: VPS of a provider or servers of your own. Join it with the same WireGuard '
                + 'tunnels and it works like any other site.',
        },
        {
            q: 'How far apart can the sites be?',
            a: 'MongoDB and Redis work best with a few milliseconds between sites, such as neighbouring cities or countries. '
                + 'Farther apart, every write waits longer: for users on several continents, see the Geo-routing architecture.',
        },
        {
            q: 'How does the Caddy of each site get the certificate of api.example.com?',
            a: 'DNS answers with both sites, so either Caddy may be asked to prove the domain. Give them a shared certificate '
                + 'storage, reached through the tunnels, or the DNS challenge of your DNS provider: each one then holds a valid '
                + 'certificate.',
        },
        {
            q: 'Do I need a DNS provider with health checks?',
            a: 'It removes a lost site from the answers by itself. Without it, a script on a surviving site can update the '
                + 'record through the API of your DNS provider, or you switch it by hand.',
        },
    ],
};
