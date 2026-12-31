import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FooterComponent } from '../footer/footer.component';
import { SeoService } from '../shared/seo.service';
import { HomeBenchmarksComponent } from '../home/sections/home-benchmarks.component';
import { BENCH_RUN, BENCH_SERVERS } from '../shared/benchmark-data';
import { WS_BENCH_RUN, WS_BENCH_SERVERS } from '../shared/websocket-benchmark-data';
import { V_SCALE_OUT } from '../videos/data/videos/scale-out';
import { V_WHY_RUST } from '../videos/data/videos/why-rust';
import { DatasetListComponent } from '../shared/dataset-list/dataset-list.component';
import { datasetLd } from '../shared/dataset-ld';
import { REST_BENCHMARK } from '../shared/datasets/rest_benchmark';
import { WEBSOCKET_BENCHMARK } from '../shared/datasets/websocket_benchmark';
import { VideoSpotlightComponent } from '../videos/video-spotlight/video-spotlight.component';

// The numbers of the hero : from the data files written from the docs, never typed here
const SMALLEST = BENCH_SERVERS.find(server => server.kind === 'shared' && server.vcpus === 1) ?? BENCH_SERVERS[0];
const LATEST = BENCH_SERVERS.map(server => server.date).sort().at(-1) ?? '';

/*
 * /benchmarks : the explorer of every benchmark (requests per second, WebSockets), moved from the home page, which keeps
 * three numbers in its Owned section. The numbers come from shared/benchmark-data.ts and websocket-benchmark-data.ts,
 * written from the docs : the docs keep the full autocannon output of every run.
 */
@Component({
    selector: 'app-benchmarks-page',
    standalone: true,
    imports: [DatasetListComponent, FooterComponent, RouterLink, HomeBenchmarksComponent, VideoSpotlightComponent],
    templateUrl: './benchmarks-page.component.html',
    styleUrl: './benchmarks-page.component.scss'
})
export class BenchmarksPageComponent {
    readonly servers = BENCH_SERVERS.length;
    readonly smallest = SMALLEST;
    readonly mostVcpus = Math.max(...BENCH_SERVERS.map(server => server.vcpus));
    readonly tested = LATEST ? new Date(`${LATEST}T00:00:00Z`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }) : '';

    // The numbers of the page as files, with their structured data
    readonly data = [REST_BENCHMARK, WEBSOCKET_BENCHMARK];

    // How every run is made : beside the claim of the hero, from the data files
    readonly setup = [
        {
            icon: 'fa-server', title: 'Real cloud servers',
            text: `${BENCH_SERVERS.length} Linode servers, from ${SMALLEST.vcpus} vCPU and ${SMALLEST.ramGB} GB ($${SMALLEST.price} a month) to ${this.mostVcpus} vCPUs`,
        },
        {
            icon: 'fa-download', title: 'Standard install',
            text: 'API Maker set up by its own installer, with the database on the same server',
        },
        {
            icon: 'fa-database', title: 'Every database',
            text: SMALLEST.databases.map(db => db.name).join(', ') + ', each tested on its own',
        },
        {
            icon: 'fa-bolt', title: 'Separate load server',
            text: `autocannon from a second server: ${BENCH_RUN.connections} connections, ${BENCH_RUN.duration} s, ${BENCH_RUN.rounds} rounds averaged`,
        },
        {
            icon: 'fa-file-lines', title: 'Public results',
            text: 'the raw output of every run and the full method, so anyone can repeat them',
        },
    ];

    // Why the memory stays low (the page Low Memory Footprint, merged here)
    readonly lean = [
        { icon: 'fa-microchip', title: 'One process, every core', text: 'One program whose threads use every core: one cache of your settings, one set of database connections.' },
        { icon: 'fa-plug', title: 'Connections on demand', text: 'The pool of an instance opens on first use and closes after 10 minutes without use.' },
        { icon: 'fa-bolt', title: 'No code per table', text: 'Five tables or five thousand: the same generic handlers serve them.' },
        { icon: 'fa-water', title: 'Streams that wait', text: 'Stream APIs read 1,000 rows at a time and wait for slow clients.' },
        { icon: 'fa-inbox', title: 'Bounded queues', text: 'At most 10,000 logs wait in memory; very large answers are not cached.' },
        { icon: 'fa-box', title: 'Your code outside', text: 'Custom code runs in sandbox containers, apart from the API Maker process.' },
    ];

    // Load tested live, on video
    readonly rustVideo = V_WHY_RUST;
    readonly rustMore = [V_SCALE_OUT];
    readonly perfLink = { label: 'The performance playlist', path: '/videos/playlists/performance' };

    // The explorer below the hero : scrolled to, so the URL of the page stays /benchmarks
    showResults(): void {
        document.getElementById('bpage-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    constructor() {
        inject(SeoService).set({
            title: 'API Benchmarks: 7 Servers, Requests per Second – API Maker',
            description: 'API Maker measured on 1 to 8 vCPU Linode servers: requests per second on MongoDB, PostgreSQL and MySQL, memory and WebSocket clients, with raw output.',
            path: '/benchmarks',
            crumbs: [{ name: 'Benchmarks', path: '/benchmarks' }],
            jsonLd: this.data.map(datasetLd),
        });
    }
}
