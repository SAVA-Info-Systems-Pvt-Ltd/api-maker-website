import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';

import { BENCH_RUN, BENCH_SERVERS, BenchServer } from '../../shared/benchmark-data';
import { WS_BENCH_CLUSTERS, WS_BENCH_RUN, WS_BENCH_SERVERS, WsBenchServer } from '../../shared/websocket-benchmark-data';

type Api = 'getAll' | 'getById';
type Mode = 'api' | 'ws';

/*
 * API Maker benchmarks : every server of the docs (benchmarks/index), one tab each, from the data written by
 * api_maker_be_rust/tools/bench_linode_helper_files/bench_website.mjs (src/app/shared/benchmark-data.ts). The tabs show
 * get all on MongoDB of their server ; the chart, the cards and the links follow the tab chosen. The chart has one
 * scale for every server, so the bars grow from one server to the next.
 */
const DOCS = 'https://docs.apimaker.dev/v4/docs/benchmarks';
const SERVERS = BENCH_SERVERS;
const KINDS: { kind: BenchServer['kind']; label: string }[] = [
    { kind: 'shared', label: 'Shared CPU' },
    { kind: 'dedicated', label: 'Dedicated CPU' },
];
// The top of the scale : the largest cached bar of every server, rounded up to four steps of a round number (the
// smallest such top : 45,742 → 50k, steps of 12.5k).
const MOST = Math.max(...SERVERS.flatMap(s => s.databases.flatMap(d => [d.getAllCached, d.getByIdCached])));
const MAX = Math.min(...[1_000, 2_000, 2_500, 5_000, 10_000, 12_500, 15_000, 20_000, 25_000].map(step => Math.ceil(MOST / (step * 4)) * step * 4));
const MOST_TAB = Math.max(...SERVERS.map(s => s.databases[0].getAll));
const DEFAULT = SERVERS.findIndex(s => s.kind === 'dedicated' && s.vcpus === Math.max(...SERVERS.filter(x => x.kind === 'dedicated').map(x => x.vcpus)));

/*
 * The WebSocket benchmarks : the same servers (benchmarks/websockets of the docs), from the data written by
 * api_maker_be_rust/tools/bench_linode_helper_files/ws_website.mjs (src/app/shared/websocket-benchmark-data.ts). The
 * tabs show how many clients each server held at once ; the bar of the panel is the memory of the server with every
 * client connected.
 */
const WS_DOCS = 'https://docs.apimaker.dev/v4/docs/benchmarks/websockets';
const WS_SERVERS = WS_BENCH_SERVERS;
const WS_MOST = Math.max(1, ...WS_SERVERS.map(s => s.clients));
const WS_DEFAULT = WS_SERVERS.findIndex(s => s.kind === 'dedicated' && s.vcpus === Math.max(...WS_SERVERS.filter(x => x.kind === 'dedicated').map(x => x.vcpus)));

@Component({
    selector: 'app-home-benchmarks',
    standalone: true,
    templateUrl: './home-benchmarks.component.html',
    styleUrl: './home-benchmarks.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeBenchmarksComponent {
    readonly servers = SERVERS;
    readonly kinds = KINDS.filter(k => SERVERS.some(s => s.kind === k.kind));
    readonly max = MAX;
    readonly ticks = [0, 1, 2, 3, 4].map(step => (MAX / 4) * step);
    readonly totalRequests = SERVERS.reduce((sum, s) => sum + s.requests, 0);
    readonly totalErrors = SERVERS.reduce((sum, s) => sum + s.errors, 0);
    readonly smallest = SERVERS[0];
    readonly mostVcpus = Math.max(...SERVERS.map(s => s.vcpus));
    readonly date = new Date(`${SERVERS[0].date}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
    readonly docs = DOCS;
    readonly run = BENCH_RUN;

    readonly selected = signal(DEFAULT >= 0 ? DEFAULT : SERVERS.length - 1);
    readonly api = signal<Api>('getAll');
    readonly showTable = signal(false);
    readonly showOutput = signal(false);

    readonly server = computed(() => SERVERS[this.selected()]);

    // REST APIs or WebSockets : the two halves of the section
    readonly mode = signal<Mode>('api');
    readonly wsServers = WS_SERVERS;
    readonly wsKinds = KINDS.filter(k => WS_SERVERS.some(s => s.kind === k.kind));
    readonly wsRun = WS_BENCH_RUN;
    readonly wsClusters = WS_BENCH_CLUSTERS;
    readonly wsDocs = WS_DOCS;
    readonly wsSmallest = WS_SERVERS[0];
    readonly wsLargest = WS_SERVERS.reduce((most, s) => (s.clients > most.clients ? s : most), WS_SERVERS[0]);
    readonly wsClientsLetIn = [...WS_SERVERS, ...WS_BENCH_CLUSTERS].reduce((sum, s) => sum + s.clientsLetIn, 0);
    readonly wsNotifications = [...WS_SERVERS, ...WS_BENCH_CLUSTERS].reduce((sum, s) => sum + s.notifications, 0);
    readonly wsDate = new Date(`${WS_BENCH_RUN.date}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
    // Every server on one scale : the clients each held at once
    readonly wsBars = WS_SERVERS.map((server, index) => ({ server, index, pct: (server.clients / WS_MOST) * 100 }));
    readonly wsSelected = signal(WS_DEFAULT >= 0 ? WS_DEFAULT : WS_SERVERS.length - 1);
    readonly wsShowOutput = signal(false);
    readonly ws = computed(() => WS_SERVERS[this.wsSelected()]);
    readonly wsReport = computed(() => `${WS_DOCS}/${this.ws().slug}.html`);

    // The memory of the server with every client connected, part by part, of what it has
    readonly wsMemory = computed(() => {
        const s = this.ws();
        const total = s.ramUsableMB || 1;
        const rest = Math.max(0, s.usedFullMB - s.apiMakerFullMB - s.kernelFullMB - s.redisFullMB);
        return [
            { key: 'am', label: 'API Maker', mb: s.apiMakerFullMB },
            { key: 'kernel', label: 'Linux kernel : the sockets', mb: s.kernelFullMB },
            { key: 'redis', label: 'Redis', mb: s.redisFullMB },
            { key: 'rest', label: 'MongoDB, sandboxes, the rest', mb: rest },
            { key: 'free', label: 'Available', mb: s.availableFullMB || Math.max(0, total - s.usedFullMB) },
        ].map(part => ({ ...part, pct: (part.mb / total) * 100 }));
    });

    readonly wsLimit = computed(() => {
        const s = this.ws();
        if (s.limit === 'memory') return `Memory ended first : ${this.format(s.availableFullMB)} MB of ${this.format(s.ramUsableMB)} MB were left.`;
        if (s.limit === 'connections') return `The connections of the service ended first, with ${this.format(s.availableFullMB)} MB of memory left : it keeps the others for the API calls.`;
        return 'The most this run opened.';
    });

    readonly bars = computed(() => {
        const api = this.api();
        return this.server().databases.map(d => {
            const plain = api === 'getAll' ? d.getAll : d.getById;
            const cached = api === 'getAll' ? d.getAllCached : d.getByIdCached;
            return { db: d, plain, cached, plainH: (plain / MAX) * 100, cachedH: (cached / MAX) * 100 };
        });
    });

    readonly apiLabel = computed(() => {
        const s = this.server();
        return `${this.api() === 'getAll' ? 'Get all · 10 rows × 10 columns' : 'Get by id'} · ${s.vcpus} ${s.kind} vCPU${s.vcpus > 1 ? 's' : ''}, ${s.ramGB} GB`;
    });

    readonly report = computed(() => `${DOCS}/${this.server().slug}.html`);

    serversOf(kind: BenchServer['kind']): { server: BenchServer; index: number; h: number }[] {
        return SERVERS.map((server, index) => ({ server, index, h: (server.databases[0].getAll / MOST_TAB) * 100 })).filter(item => item.server.kind === kind);
    }

    select(index: number): void {
        this.selected.set(index);
    }

    wsServersOf(kind: WsBenchServer['kind']): { server: WsBenchServer; index: number; h: number }[] {
        return WS_SERVERS.map((server, index) => ({ server, index, h: (server.clients / WS_MOST) * 100 })).filter(item => item.server.kind === kind);
    }

    // The tabs of the WebSocket half : the arrows move along every server, Home and End go to the first and the last.
    onWsTabKey(event: KeyboardEvent): void {
        const last = WS_SERVERS.length - 1;
        const now = this.wsSelected();
        const next = { ArrowRight: now + 1, ArrowDown: now + 1, ArrowLeft: now - 1, ArrowUp: now - 1, Home: 0, End: last }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        const index = (next + WS_SERVERS.length) % WS_SERVERS.length;
        this.wsSelected.set(index);
        const tab = (event.currentTarget as HTMLElement).querySelector<HTMLElement>(`[data-index="${index}"]`);
        tab?.focus();
    }

    // REST APIs ← → WebSockets, with the arrows
    onModeKey(event: KeyboardEvent): void {
        if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const next: Mode = event.key === 'Home' ? 'api' : event.key === 'End' ? 'ws' : this.mode() === 'api' ? 'ws' : 'api';
        this.mode.set(next);
        (event.currentTarget as HTMLElement).querySelector<HTMLElement>(`[data-mode="${next}"]`)?.focus();
    }

    // 1,044,480 → 1.04M ; 312,972 → 313k ; 16,400 → 16.4k
    clients(n: number): string {
        return n >= 1_000_000 ? `${(n / 1_000_000).toFixed(2)}M` : n >= 100_000 ? `${Math.round(n / 1000)}k` : n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
    }

    perGb(kb: number): number {
        return kb > 0 ? Math.round((1024 * 1024) / kb) : 0;
    }

    // The tabs : the arrows move along every server, Home and End go to the first and the last.
    onTabKey(event: KeyboardEvent): void {
        const last = SERVERS.length - 1;
        const now = this.selected();
        const next = { ArrowRight: now + 1, ArrowDown: now + 1, ArrowLeft: now - 1, ArrowUp: now - 1, Home: 0, End: last }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        const index = (next + SERVERS.length) % SERVERS.length;
        this.selected.set(index);
        const tab = (event.currentTarget as HTMLElement).querySelector<HTMLElement>(`[data-index="${index}"]`);
        tab?.focus();
    }

    setApi(api: Api): void {
        this.api.set(api);
    }

    format(n: number): string {
        return n.toLocaleString('en-US');
    }

    thousands(n: number): string {
        return n === 0 ? '0' : `${n / 1000}k`;
    }

    // 45,742 → 45.7k ; 2,548 → 2.5k ; 812 → 812
    compact(n: number): string {
        return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
    }

    // 38,130,983 → 38.13M ; 152,822 → 153k
    short(n: number): string {
        return n >= 1_000_000 ? `${(n / 1_000_000).toFixed(2)}M` : `${Math.round(n / 1000)}k`;
    }
}
