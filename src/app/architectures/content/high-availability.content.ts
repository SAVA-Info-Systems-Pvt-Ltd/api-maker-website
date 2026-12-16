import { ArchInfo } from '../architecture.types';
import { capacityText } from '../../shared/benchmark';
import { V_LAUNCHPAD_CLUSTERS } from '../../videos/data/videos/launchpad-clusters';
import { V_SCALE_OUT } from '../../videos/data/videos/scale-out';

export const HIGH_AVAILABILITY_INFO: ArchInfo = {
    slug: 'high-availability',
    level: 4,
    name: 'High availability',
    tagline: 'A spare for every tier: two Caddy load balancers on a floating IP, three API servers and replicated databases.',
    summary: 'Any single VPS can stop and the apps keep working. The public IP floats between two Caddy load balancers, health checks '
        + 'steer around failed servers, and every database has a copy ready to take over. Upgrades roll through the servers '
        + 'one at a time.',
    icon: 'fa-shield-halved',
    servers: '10+ VPS',
    capacity: capacityText(3, 4),
    bestFor: ['Business-critical APIs', 'Uptime SLAs', 'Upgrades in office hours', 'Payments and bookings'],
    metaTitle: 'Highly Available API Maker – No Single Point of Failure',
    metaDescription: 'API Maker with no single point of failure: two Caddy load balancers on a floating IP, health checks, three '
        + 'API servers and replicated databases.',
    traits: { scaleOut: true, noSpof: true, dataTier: true, nearUsers: false, multiCloud: false, isolation: false },
    benefits: [
        {
            icon: 'fa-shield-halved',
            title: 'Survives any one VPS',
            text: 'A load balancer, an API server, a database member: any single machine can stop while the apps keep working.',
        },
        {
            icon: 'fa-network-wired',
            title: 'One address, always',
            text: 'The floating IP moves to the standby load balancer within seconds. Apps and DNS never see a change.',
        },
        {
            icon: 'fa-heart-pulse',
            title: 'Health checks built in',
            text: 'Every API Maker server answers GET /ping, which tells Caddy on the load balancers where to send traffic, and where not to.',
        },
        {
            icon: 'fa-clock',
            title: 'Schedulers never stop',
            text: 'The server which runs a scheduler can fail: another one takes it over within about twenty seconds.',
        },
        {
            icon: 'fa-circle-up',
            title: 'Upgrades in office hours',
            text: 'Roll a new API Maker version through the servers one at a time, with API Maker Launchpad (Cloud mode), '
                + 'without a maintenance window. The Deploy page of the admin panel upgrades every server at once instead.',
        },
        {
            icon: 'fa-database',
            title: 'Every database has a copy',
            text: 'API Maker DB elects a new primary by itself, and your database fails over to its standby.',
        },
    ],
    serverRoles: [
        {
            role: 'Caddy load balancers',
            count: '×2: active, standby',
            icon: 'fa-lock',
            cpu: '2 vCPU',
            ram: '2 GB',
            disk: '20 GB SSD',
            runs: ['Caddy: HTTPS, WSS and health checks, the same certificates on both', 'keepalived: the floating IP'],
            ports: ['443 and 80: on the floating IP', 'VRRP: between the two only'],
        },
        {
            role: 'API servers',
            count: '×3 or more',
            icon: 'fa-server',
            cpu: '4 – 8 vCPU',
            ram: '8 – 16 GB',
            disk: '40 GB SSD',
            runs: ['API Maker, run by systemd, the same .env on every server', 'The admin panel, served by API Maker where .env names its folder'],
            ports: ['38246 (APIs and WebSockets) and 4626 (admin panel): from the load balancers only'],
        },
        {
            role: 'Data servers',
            count: '×3',
            icon: 'fa-leaf',
            cpu: '4 vCPU',
            ram: '16 GB',
            disk: '200 GB NVMe',
            runs: ['A MongoDB member of rs0: API Maker DB and logs', 'A Redis master, and the replica of another master'],
            ports: ['27017, 6379 – 6380, 16379 – 16380: from the API servers and each other'],
            note: 'Three servers hold both clusters: when one stops, its Redis master has a replica on another server.',
        },
        {
            role: 'Database servers',
            count: '×2: primary, standby',
            icon: 'fa-database',
            cpu: '8 vCPU',
            ram: '32 GB',
            disk: '500 GB NVMe',
            runs: ['PostgreSQL with streaming replication', 'Patroni or repmgr, and a virtual IP'],
            ports: ['5432 on the virtual IP: from the API servers only'],
        },
    ],
    snippets: [
        {
            title: 'Both load balancers: Caddy, with health checks',
            file: '/etc/caddy/Caddyfile',
            lang: 'text',
            code: [
                'api.example.com {',
                '    reverse_proxy 10.0.1.11:38246 10.0.1.12:38246 10.0.1.13:38246 {',
                '        lb_policy least_conn',
                '        lb_try_duration 5s         # a failed server: the request goes to another one',
                '        health_uri /ping',
                '        health_interval 2s',
                '    }',
                '}',
                '',
                'ws.example.com {                   # the WebSockets: the same port of API Maker',
                '    reverse_proxy 10.0.1.11:38246 10.0.1.12:38246 10.0.1.13:38246 {',
                '        lb_policy least_conn',
                '        health_uri /ping',
                '        health_interval 2s',
                '    }',
                '}',
            ].join('\n'),
            note: 'The same Caddyfile on lb-1 and lb-2. Both need the certificates: give them a shared storage, or the DNS challenge of '
                + 'your DNS provider, so the standby serves HTTPS the moment it takes the floating IP.',
        },
        {
            title: 'lb-1: keepalived, the floating IP',
            file: 'keepalived.conf',
            lang: 'text',
            code: [
                'vrrp_script caddy {',
                '    script "pidof caddy"',
                '    interval 2',
                '}',
                '',
                'vrrp_instance api {',
                '    state MASTER                 # BACKUP on lb-2',
                '    priority 150                 # 100 on lb-2',
                '    interface eth1',
                '    virtual_router_id 51',
                '    advert_int 1',
                '    unicast_src_ip 10.0.0.2      # lb-1',
                '    unicast_peer {',
                '        10.0.0.3                 # lb-2',
                '    }',
                '    virtual_ipaddress {',
                '        203.0.113.10',
                '    }',
                '    track_script {',
                '        caddy',
                '    }',
                '    notify_master /etc/keepalived/claim-ip.sh    # asks your provider to route the IP here',
                '}',
            ].join('\n'),
            note: 'VPS networks rarely carry multicast, hence the unicast peers.',
        },
    ],
    tradeoffs: [
        'Twice the machines of a simple setup, to patch and to watch.',
        'A floating IP moves within one location of one provider. To survive the loss of a data center, see Multi-cloud.',
        'Requests running on a server or database at the moment it fails return an error: let clients retry safe requests.',
        'Test your failovers on purpose, before a real failure tests them for you.',
    ],
    next: { slug: 'multi-cloud', why: 'A whole data center, or a whole provider, must be able to fail.' },
    videos: [V_LAUNCHPAD_CLUSTERS, V_SCALE_OUT],
    faqs: [
        {
            q: 'Why a floating IP and not DNS with two addresses?',
            a: 'A floating IP moves within seconds and every client follows it at once. DNS answers are cached by resolvers and '
                + 'devices, often for minutes, so users keep reaching a failed address. DNS is the right tool between regions, as '
                + 'the Geo-routing architecture shows, with a setup like this one in each region.',
        },
        {
            q: 'Does my VPS provider support floating IPs?',
            a: 'Most do, under names like floating, reserved, failover or additional IP. keepalived decides which load balancer '
                + 'holds it, and a small script calls the API of the provider when the IP has to be routed to the other one.',
        },
        {
            q: 'What happens to WebSocket clients when a server fails?',
            a: 'Their connections close. The clients reconnect through Caddy, land on another server and subscribe '
                + 'again. Plan for events missed while reconnecting, for example by reloading the data after a reconnect.',
        },
    ],
};
