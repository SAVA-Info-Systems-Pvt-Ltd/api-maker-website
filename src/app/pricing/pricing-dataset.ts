import type { PlanServer } from './pricing.content';

/*
 * The dataset of the comparison with Supabase and Appwrite : every size of server they sell, with its configuration, and what they ask for use
 * over a plan. The box "The same app, three bills", the table under it and its CSV file all come from here.
 *
 * Read on 25 December 2026, from the pages in `sources`. Read all of them again before a change, and change PRICES_READ with it.
 *
 * Two rules keep it like for like :
 * 1. The nearest size which is not smaller, by memory or by vCPU, and dedicated cores only next to dedicated cores. What still differs is shown.
 * 2. What is unclear or depends on use is counted in their favour : every download from the cache at Supabase, the bandwidth of every project
 *    together at Appwrite, and nothing for users, requests, functions, messages or logs.
 */
export const PRICES_READ = '25 December 2026';

// The app in every bill, in GB
export const EXAMPLE_APP = { database: 50, files: 250 };

/*
 * Memory and disk in GB, the price in $ a month. `vcpu` null : they do not publish it. `disk` : what is in the price. `connections` : to the database.
 * `onRequest` : the plan which has this size has no public price.
 */
export interface Size { name: string; vcpu: number | null; cores: 'shared' | 'dedicated'; memory: number; disk: number; connections: number; price: number; onRequest?: boolean }
interface Provider {
    name: string;
    // Their word for cores which are for you alone
    dedicated: string;
    // The plan, and the credits for servers in it
    plan: { price: number; credits: number };
    // In the plan, then the price of a GB more. `perProject` : the plan gives it to each project
    disk: { more: number };
    files: { included: number; more: number; perProject: boolean };
    downloads: { included: number; more: number; perProject: boolean };
    project: { price: number; server: string };
    sizes: Size[];
    sources: { name: string; url: string }[];
}

const size = (name: string, vcpu: number | null, cores: Size['cores'], memory: number, disk: number, connections: number, price: number, onRequest = false): Size =>
    ({ name, vcpu, cores, memory, disk, connections, price, onRequest });

export const SUPABASE: Provider = {
    name: 'Supabase Pro',
    dedicated: 'dedicated',
    plan: { price: 25, credits: 10 },
    disk: { more: 0.125 },
    files: { included: 100, more: 0.0213, perProject: false },
    // 250 GB, and 250 GB more from the cache
    downloads: { included: 500, more: 0.03, perProject: false },
    project: { price: 10, server: 'each on a server of its own, Micro: shared CPU, 1 GB' },
    sizes: [
        size('Micro', null, 'shared', 1, 8, 60, 10), size('Small', null, 'shared', 2, 8, 90, 15), size('Medium', null, 'shared', 4, 8, 120, 60),
        size('Large', 2, 'dedicated', 8, 8, 160, 110), size('XL', 4, 'dedicated', 16, 8, 240, 210), size('2XL', 8, 'dedicated', 32, 8, 380, 410),
        size('4XL', 16, 'dedicated', 64, 8, 480, 960), size('8XL', 32, 'dedicated', 128, 8, 490, 1870), size('12XL', 48, 'dedicated', 192, 8, 500, 2800),
        size('16XL', 64, 'dedicated', 256, 8, 500, 3730),
    ],
    sources: [
        { name: 'Supabase pricing', url: 'https://supabase.com/pricing' },
        { name: 'Supabase compute', url: 'https://supabase.com/docs/guides/platform/compute-and-disk' },
    ],
};

// Its cores are "reserved" ones. Its docs : "the Pro plan allows the four smallest"
export const APPWRITE: Provider = {
    name: 'Appwrite Pro',
    dedicated: 'reserved',
    plan: { price: 25, credits: 10 },
    disk: { more: 0.125 },
    files: { included: 150, more: 0.028, perProject: true },
    downloads: { included: 2000, more: 0.15, perProject: true },
    project: { price: 15, server: 'without a server of their own' },
    sizes: [
        size('Starter', 1, 'dedicated', 1, 10, 100, 10), size('Standard', 2, 'dedicated', 2, 25, 200, 20), size('Standard Plus', 2, 'dedicated', 4, 50, 500, 49),
        size('Professional', 4, 'dedicated', 8, 200, 1000, 85), size('Business', 4, 'dedicated', 16, 500, 2000, 160, true),
        size('Business Plus', 4, 'dedicated', 32, 1000, 4000, 299, true), size('Enterprise', 8, 'dedicated', 32, 2000, 5000, 425, true),
        size('Enterprise Plus', 8, 'dedicated', 64, 3000, 10000, 699, true), size('Scale', 16, 'dedicated', 64, 4000, 10000, 999, true),
        size('Scale Plus', 16, 'dedicated', 128, 5000, 10000, 1699, true), size('Scale Pro', 32, 'dedicated', 128, 6000, 10000, 2399, true),
        size('Scale Max', 32, 'dedicated', 256, 8000, 10000, 4099, true),
    ],
    sources: [
        { name: 'Appwrite pricing', url: 'https://appwrite.io/pricing' },
        { name: 'Appwrite servers', url: 'https://appwrite.io/docs/products/databases/postgresql' },
    ],
};

// ── The size next to one of ours ──────────────────────────────
export type MatchBy = 'memory' | 'vcpu';
type Ours = Pick<PlanServer, 'kind' | 'vcpu' | 'memory' | 'disk'>;

// Not smaller in the one, then the nearest in the other, then the cheapest
export const nearestSize = (sizes: Size[], ours: Ours, by: MatchBy): Size => {
    const other = by === 'memory' ? 'vcpu' : 'memory';
    return sizes
        .filter(one => (ours.kind === 'balanced' || one.cores === 'dedicated') && (one[by] ?? 0) >= ours[by])
        .sort((a, b) => a[by]! - b[by]! || Math.abs((a[other] ?? ours[other]) - ours[other]) - Math.abs((b[other] ?? ours[other]) - ours[other]) || a.price - b.price)[0];
};

// ── A bill ────────────────────────────────────────────────────
// A number of a server, and how it stands next to ours. `than` : 0 the same, null not known
export interface Spec { icon: string; value: string; name: string; than: number | null; says: string }
export interface Bill {
    name: string; server: string; specs: Spec[]; lines: { name: string; value: number }[]; total: number;
    onRequest: boolean; size: Size; cores: string; sources: Provider['sources'];
}

export const gb = (amount: number): string => amount < 1000 ? `${amount} GB` : `${(amount / 1000).toLocaleString('en-US', { maximumFractionDigits: 2 })} TB`;
const says = (difference: number, unit: (amount: number) => string): string =>
    difference === 0 ? 'the same' : `${unit(Math.abs(difference))} ${difference > 0 ? 'more' : 'less'}`;

const billOf = (from: Provider, ours: Ours & { downloads: number }, by: MatchBy, projects: number, downloads: number): Bill => {
    const used = nearestSize(from.sizes, ours, by);
    const { database, files } = EXAMPLE_APP;
    const of = (part: { included: number; perProject: boolean }) => part.included * (part.perProject ? projects : 1);
    const disk = Math.max(used.disk, database);
    const cores = used.cores === 'dedicated' ? from.dedicated : used.cores;
    const better = used.cores === 'dedicated' && ours.kind === 'balanced'; // ours are shared
    const spec = (icon: string, value: string, name: string, than: number | null, unit: (amount: number) => string): Spec =>
        ({ icon, value, name, than, says: than === null ? 'number not public' : says(than, unit) });
    const lines: [string, number][] = [
        ...(used.onRequest ? [] : [[`The Pro plan, less its $${from.plan.credits} of credits`, from.plan.price - from.plan.credits] as [string, number]]),
        [`Server ${used.name}: ${used.vcpu ? `${used.vcpu} ${cores} vCPU` : `${cores} CPU`}, ${used.memory} GB of memory`, used.price],
        [`${projects - 1} more ${projects === 2 ? 'project' : 'projects'}, ${from.project.server}`, (projects - 1) * from.project.price],
        [`${disk - used.disk} GB more disk for the database`, (disk - used.disk) * from.disk.more],
        [`${gb(Math.max(0, files - of(from.files)))} more of files`, Math.max(0, files - of(from.files)) * from.files.more],
        [`${gb(Math.max(0, downloads * 1000 - of(from.downloads)))} more of downloads`, Math.max(0, downloads * 1000 - of(from.downloads)) * from.downloads.more],
    ];
    return {
        name: used.onRequest ? from.name.replace(' Pro', '') : from.name,
        server: used.name,
        size: used,
        cores,
        onRequest: !!used.onRequest,
        sources: from.sources,
        specs: [
            {
                ...spec('fa-microchip', used.vcpu ? `${used.vcpu} vCPU` : 'CPU', cores, used.vcpu === null ? null : used.vcpu - ours.vcpu, amount => `${amount}`),
                ...(better ? { than: Math.sign(used.vcpu! - ours.vcpu) || 1, says: `${says(used.vcpu! - ours.vcpu, amount => `${amount}`)}, but ${cores}` } : {}),
            },
            spec('fa-memory', gb(used.memory), 'memory', used.memory - ours.memory, gb),
            spec('fa-hard-drive', gb(disk), 'disk', disk - ours.disk, gb),
            spec('fa-download', gb(of(from.downloads)), 'downloads', of(from.downloads) - ours.downloads * 1000, gb),
        ],
        lines: lines.filter(([, value]) => value > 0).map(([name, value]) => ({ name, value })),
        total: Math.round(lines.reduce((sum, [, value]) => sum + value, 0)),
    };
};
export const rivalBills = (ours: Ours & { downloads: number }, by: MatchBy, projects: number, downloads: number): Bill[] =>
    [SUPABASE, APPWRITE].map(from => billOf(from, ours, by, projects, downloads));

// A table as a CSV file
export const csv = (rows: Record<string, string | number | null>[]): string => {
    const cell = (value: string | number | null) => `"${String(value ?? '').replace(/"/g, '""')}"`;
    return [Object.keys(rows[0]).map(cell).join(','), ...rows.map(row => Object.values(row).map(cell).join(','))].join('\r\n') + '\r\n';
};
