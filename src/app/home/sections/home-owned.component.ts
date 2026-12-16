import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BENCH_SERVERS } from '../../shared/benchmark-data';
import { OPEN_SOURCE } from '../../shared/editions';
import { WS_SMALLEST } from '../../shared/websocket-benchmark';

/*
 * Owned, the third pillar of go_to_market.md : your servers, your data, open source, from one server to many. The numbers are those of the smallest
 * server of the benchmarks, run on API Maker Enterprise (shared/benchmark-data.ts and shared/websocket-benchmark-data.ts, written from the docs), so
 * they change with the benchmarks. The full explorer of every server is the page /benchmarks.
 */
const SMALLEST = BENCH_SERVERS.find(server => server.kind === 'shared' && server.vcpus === 1) ?? BENCH_SERVERS[0];
const MONGODB = SMALLEST.databases.find(db => db.key === 'mongodb') ?? SMALLEST.databases[0];

@Component({
    selector: 'app-home-owned',
    standalone: true,
    imports: [RouterLink],
    templateUrl: './home-owned.component.html',
    styleUrl: './home-owned.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeOwnedComponent {
    readonly price = SMALLEST.price;
    readonly licenseName = OPEN_SOURCE.licenseName;

    readonly kpis = [
        {
            value: MONGODB.getAll.toLocaleString('en-US'), unit: 'req/s',
            text: `a whole table read from MongoDB, on a $${SMALLEST.price} server with ${SMALLEST.vcpus} vCPU and ${SMALLEST.ramGB} GB`,
        },
        {
            value: String(SMALLEST.apiMakerMB), unit: 'MB',
            text: 'the API Maker process at rest, one Rust program for the APIs, the WebSockets and the admin panel',
        },
        {
            value: WS_SMALLEST.clients.toLocaleString('en-US'), unit: 'clients',
            text: `WebSocket clients connected at once, on the same $${WS_SMALLEST.price} server`,
        },
    ];

    readonly providers = [
        { name: 'AWS', logo: 'assets/images/cloud-provider-1.webp' },
        { name: 'Azure', logo: 'assets/images/cloud-provider-2.webp' },
        { name: 'Google Cloud', logo: 'assets/images/cloud-provider-3.webp' },
        { name: 'Linode', logo: 'assets/images/cloud-provider-4.webp' },
        { name: 'Your data centre', logo: 'assets/images/cloud-provider-5.webp' },
        { name: 'Any other cloud', logo: 'assets/images/cloud-provider-6.webp' },
    ];
}
