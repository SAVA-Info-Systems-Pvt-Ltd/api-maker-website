import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
    CALLS, COMPUTE, CONNECTIONS, DISK, EGRESS, FILES, MESSAGES, PRICES_READ, START_USAGE, USERS,
    billOf, count, gigabytes, millions, money, serverFor, totalOf,
} from './supabase-bill';

/** What a month on Supabase Pro costs with the numbers of the reader, item by item, and the price of a server of their own beside it. */
@Component({
    selector: 'app-supabase-bill',
    standalone: true,
    templateUrl: './supabase-bill.component.html',
    styleUrl: '../calculator.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SupabaseBillComponent {
    readonly sizes = COMPUTE;
    readonly read = PRICES_READ;
    readonly compute = signal(START_USAGE.compute);
    readonly domain = signal(START_USAGE.domain);
    readonly pitr = signal(START_USAGE.pitr);
    readonly phone = signal(START_USAGE.phone);

    // Each slider walks a list of round numbers
    readonly sliders = [
        { key: 'users', label: 'Users who sign in, a month', list: USERS, text: count },
        { key: 'egress', label: 'Data sent to them, a month', list: EGRESS, text: gigabytes },
        { key: 'files', label: 'Files in Storage', list: FILES, text: gigabytes },
        { key: 'disk', label: 'Disk of the database', list: DISK, text: gigabytes },
        { key: 'messages', label: 'Realtime messages, a month', list: MESSAGES, text: millions },
        { key: 'connections', label: 'Realtime connections at once', list: CONNECTIONS, text: count },
        { key: 'calls', label: 'Edge Function calls, a month', list: CALLS, text: millions },
    ].map(s => {
        const at = signal(s.list.indexOf(START_USAGE[s.key as 'users']));
        return { ...s, at, last: s.list.length - 1, said: computed(() => s.text(s.list[at()])) };
    });

    readonly lines = computed(() => {
        const of = (key: string) => { const s = this.sliders.find(x => x.key === key)!; return s.list[s.at()]; };
        return billOf({
            compute: this.compute(), users: of('users'), egress: of('egress'), files: of('files'), disk: of('disk'), messages: of('messages'),
            connections: of('connections'), calls: of('calls'), domain: this.domain(), pitr: this.pitr(), phone: this.phone(),
        });
    });
    readonly total = computed(() => money(totalOf(this.lines())));
    readonly server = computed(() => serverFor(this.compute()));
    readonly money = money;

    value(event: Event): number {
        return +(event.target as HTMLInputElement).value;
    }

    checked(event: Event): boolean {
        return (event.target as HTMLInputElement).checked;
    }
}
