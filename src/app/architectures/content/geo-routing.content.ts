import { ArchInfo } from '../architecture.types';
import { capacity, rpsText } from '../../shared/benchmark';
import { V_SCALE_OUT } from '../../videos/data/videos/scale-out';
import { V_WEBSOCKETS } from '../../videos/data/videos/websockets';

export const GEO_ROUTING_INFO: ArchInfo = {
    slug: 'geo-routing',
    level: 5,
    name: 'Geo-routing: the nearest region',
    tagline: 'HTTP calls and WebSockets answered by the region nearest to each user, behind one address for the whole world.',
    summary: 'Start with one address answered directly by one place, then add regions: GeoDNS sends every user to the nearest '
        + 'one, for HTTP calls and WebSockets alike. Reads stay in the region, while writes and events cross the world in the '
        + 'background.',
    icon: 'fa-earth-americas',
    servers: '10+ VPS',
    capacity: `${rpsText(3 * capacity(4))} req/s on 3 regions × 4 cores`,
    bestFor: ['Users on several continents', 'Real-time apps worldwide', 'Mobile apps', 'Global SaaS'],
    metaTitle: 'Geo-Routed API Maker – HTTP and WebSockets Near Every User',
    metaDescription: 'Serve API Maker HTTP calls and WebSockets from the nearest region with GeoDNS: regional servers, local '
        + 'MongoDB reads, writes to a home region.',
    traits: { scaleOut: true, noSpof: true, dataTier: true, nearUsers: true, multiCloud: true, isolation: false },
    benefits: [
        {
            icon: 'fa-gauge-high',
            title: 'Fast everywhere',
            text: 'Users talk to servers a few milliseconds away instead of across an ocean, and the TLS handshake with Caddy happens nearby.',
        },
        {
            icon: 'fa-plug',
            title: 'WebSockets nearby',
            text: 'Each client keeps its WebSocket in its own region, and events raised anywhere reach it through Redis.',
        },
        {
            icon: 'fa-at',
            title: 'One address',
            text: 'api.example.com stays the same for every user and every app. DNS does the routing.',
        },
        {
            icon: 'fa-book-open',
            title: 'Local reads',
            text: 'With readPreference=nearest, the servers of each region read from the database member next to them.',
        },
        {
            icon: 'fa-life-ring',
            title: 'Regions back each other up',
            text: 'When a region fails, DNS sends its users to the next one and they keep working.',
        },
        {
            icon: 'fa-code-branch',
            title: 'The same APIs everywhere',
            text: 'Every region reads the same API Maker DB: one git pull and every server in the world reloads.',
        },
    ],
    serverRoles: [
        {
            role: 'GeoDNS',
            count: '×2, or your DNS provider',
            icon: 'fa-globe',
            cpu: '1 vCPU',
            ram: '1 GB',
            disk: '10 GB SSD',
            runs: ['PowerDNS with the GeoIP backend', 'Health checks of every region'],
            ports: ['53: from the internet'],
        },
        {
            role: 'Caddy load balancer',
            count: '×1 per region',
            icon: 'fa-lock',
            cpu: '2 vCPU',
            ram: '2 GB',
            disk: '20 GB SSD',
            runs: ['Caddy: HTTPS and WSS for api. and ws.example.com', 'Load balancing over the servers of its region'],
            ports: ['443 and 80: from the internet'],
        },
        {
            role: 'API servers',
            count: '×1+ per region',
            icon: 'fa-server',
            cpu: '4 – 8 vCPU',
            ram: '8 – 16 GB',
            disk: '40 GB SSD',
            runs: ['API Maker, run by systemd, the same .env in every region', 'Two per region to survive a server'],
            ports: ['38246 (APIs and WebSockets) and 4626 (admin panel): from the Caddy of the region'],
        },
        {
            role: 'MongoDB members',
            count: '×1 per region',
            icon: 'fa-leaf',
            cpu: '4 vCPU',
            ram: '16 GB',
            disk: '200 GB NVMe',
            runs: ['One replica set: your data and API Maker DB', 'The primary in the home region'],
            ports: ['27017: private, through tunnels between regions'],
        },
        {
            role: 'Redis Cluster',
            count: '×3 – 6, home region',
            icon: 'fa-bolt',
            cpu: '2 vCPU',
            ram: '8 GB',
            disk: '20 GB SSD',
            runs: ['Events, locks and cache for every region'],
            ports: ['6379: private, from the API servers of every region'],
        },
    ],
    snippets: [
        {
            title: 'GeoDNS: the nearest region that answers',
            file: 'example.com zone · PowerDNS',
            lang: 'text',
            code: [
                '; Frankfurt, New York, Singapore: the closest one whose port 443 answers',
                'api.example.com.  60  IN  LUA  A  "ifportup(443, {\'198.51.100.10\', \'203.0.113.10\', \'192.0.2.10\'}, {selector=\'pickclosest\'})"',
            ].join('\n'),
            note: 'pickclosest needs the GeoIP backend of PowerDNS. A DNS provider with geo routing and health checks does the same.',
        },
        {
            title: 'API servers of every region',
            file: '.env',
            code: [
                'am__serverName="sgp-api-1"   # region and server, to find it in the dashboards',
                '',
                '# One replica set over the three regions, the primary in Frankfurt',
                'am__mongo_db_connection="mongodb://api_maker:***@10.20.1.20:27017,10.20.2.20:27017,10.20.3.20:27017/api_maker_db?authSource=admin&replicaSet=rs0"',
                '',
                '# Redis of the home region, shared by every region',
                'am__redisInternal=\'{"nodes": [{host: "10.20.1.21", port: 6379, pass: "***"}, {host: "10.20.1.22", port: 6379, pass: "***"}, {host: "10.20.1.23", port: 6379, pass: "***"}]}\'',
                'am__redisExternal=\'{"nodes": [{host: "10.20.1.21", port: 6379, pass: "***"}, {host: "10.20.1.22", port: 6379, pass: "***"}, {host: "10.20.1.23", port: 6379, pass: "***"}]}\'',
            ].join('\n'),
        },
        {
            title: 'Instance of your data: reads from the member of the region',
            file: 'connection string',
            lang: 'text',
            code: 'mongodb://app:***@10.20.1.20:27017,10.20.2.20:27017,10.20.3.20:27017/shop?replicaSet=rs0&readPreference=nearest',
        },
    ],
    tradeoffs: [
        'Writes travel to the home region: from Singapore, each write waits a round trip to Frankfurt.',
        'Nearest reads can lag the primary by a moment. Read from the primary where users must see their own writes at once.',
        'Redis lives in the home region: for far regions a cache hit costs a round trip there, often more than a local read.',
        'Every region adds servers, tunnels and monitoring. Start with two regions where most of your users are.',
    ],
    videos: [V_SCALE_OUT, V_WEBSOCKETS],
    faqs: [
        {
            q: 'Does a WebSocket client stay in one region?',
            a: 'Yes. A WebSocket stays on the server it connected to, in the region DNS gave it, and events raised in any region '
                + 'reach it through Redis. If its region fails, the client reconnects and DNS gives it the next region.',
        },
        {
            q: 'How does the Caddy of every region get its certificates?',
            a: 'GeoDNS gives each place of the world a different region, so the checks of Let\'s Encrypt can reach any of them. Give '
                + 'the Caddy of every region a shared certificate storage, or the DNS challenge of your DNS provider.',
        },
        {
            q: 'Do I need a paid GeoDNS service?',
            a: 'No. PowerDNS with its GeoIP backend runs on two small VPS and picks the closest region that answers. A DNS '
                + 'provider with geo routing works the same way.',
        },
        {
            q: 'Why not a Redis in every region?',
            a: 'API Maker clears cached responses and publishes events in the Redis shared by every server. With a Redis per '
                + 'region, the other regions would keep stale responses and never hear the events.',
        },
    ],
};
