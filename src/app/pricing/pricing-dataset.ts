import { S3_STORAGE, SSD_STORAGE, s3PriceOf, ssdPriceOf } from './pricing.content';
import type { PlanServer, VpsKind, Zone } from './pricing.content';

/*
 * The dataset of the comparison with Supabase and Appwrite : every size of server their public plans sell, and what they ask for use over a plan.
 *
 * Read on 28 December 2026, from the pages in `sources`. Read all of them again before a change, and change PRICES_READ with it.
 *
 * Only servers with the same memory (matchesOf) : a plan of ours is compared where both of them sell a server of its size, each without a call to their
 * sales. A plan without such a pair is not in the comparison at all, and the page says nothing about it. Their CPUs are not always like ours, so the page
 * names the CPUs of each one, and never says that two servers are the same. Supabase publishes no number of CPUs for its shared sizes : the page says so.
 * What depends on use is counted in their favour : every download from the cache at Supabase, and nothing for users, requests, functions, messages or logs.
 */
export const PRICES_READ = '28 December 2026';

// Memory and disk in GB, the price in $ a month. `cpu` null : they do not publish it. `disk` : what is in the price
interface Size { name: string; cpu: number | null; cores: 'shared' | 'dedicated'; memory: number; disk: number; price: number }
interface Provider {
    id: string;
    name: string;
    // Their word for a CPU which is for you alone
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

const size = (name: string, cpu: number | null, cores: Size['cores'], memory: number, disk: number, price: number): Size => ({ name, cpu, cores, memory, disk, price });

export const SUPABASE: Provider = {
    id: 'supabase',
    name: 'Supabase',
    dedicated: 'dedicated',
    plan: { price: 25, credits: 10 },
    disk: { more: 0.125 },
    files: { included: 100, more: 0.0213, perProject: false },
    // 250 GB, and 250 GB more from the cache
    downloads: { included: 500, more: 0.03, perProject: false },
    project: { price: 10, server: 'each on its own Micro server' },
    sizes: [
        size('Micro', null, 'shared', 1, 8, 10), size('Small', null, 'shared', 2, 8, 15), size('Medium', null, 'shared', 4, 8, 60),
        size('Large', 2, 'dedicated', 8, 8, 110), size('XL', 4, 'dedicated', 16, 8, 210), size('2XL', 8, 'dedicated', 32, 8, 410),
        size('4XL', 16, 'dedicated', 64, 8, 960), size('8XL', 32, 'dedicated', 128, 8, 1870), size('12XL', 48, 'dedicated', 192, 8, 2800),
        size('16XL', 64, 'dedicated', 256, 8, 3730),
    ],
    sources: [
        { name: 'Supabase pricing', url: 'https://supabase.com/pricing' },
        { name: 'Supabase compute', url: 'https://supabase.com/docs/guides/platform/compute-and-disk' },
    ],
};

// Its CPUs are "reserved" ones. Its docs : "the Pro plan allows the four smallest". The larger ones are of a plan without a public price, so they are not here
export const APPWRITE: Provider = {
    id: 'appwrite',
    name: 'Appwrite',
    dedicated: 'reserved',
    plan: { price: 25, credits: 10 },
    disk: { more: 0.125 },
    files: { included: 150, more: 0.028, perProject: true },
    downloads: { included: 2000, more: 0.15, perProject: true },
    project: { price: 15, server: 'without a server of their own' },
    sizes: [
        size('Starter', 1, 'dedicated', 1, 10, 10), size('Standard', 2, 'dedicated', 2, 25, 20), size('Standard Plus', 2, 'dedicated', 4, 50, 49),
        size('Professional', 4, 'dedicated', 8, 200, 85),
    ],
    sources: [
        { name: 'Appwrite pricing', url: 'https://appwrite.io/pricing' },
        { name: 'Appwrite servers', url: 'https://appwrite.io/docs/products/databases/postgresql' },
    ],
};

// ── The server with as much memory at both of them ────────────
// `cpu` : its CPUs in words, without a number where there is none to read
export interface Rival { from: Provider; size: Size; cpu: string }
export interface Match { plan: string; name: string; kind: VpsKind; ours: PlanServer; rivals: Rival[] }

const PROVIDERS = [SUPABASE, APPWRITE];
const cpuOf = (from: Provider, { cpu, cores }: Size): string => {
    const kind = cores === 'dedicated' ? from.dedicated : cores;
    return cpu === null ? `${kind} CPU` : `${cpu} ${kind} CPU`;
};
export const matchesOf = (plans: { id: string; name: string; ours: PlanServer }[]): Match[] => plans.flatMap(({ id, name, ours }) => {
    const rivals = PROVIDERS.flatMap(from => from.sizes.filter(one => one.memory === ours.memory).slice(0, 1).map(one => ({ from, size: one, cpu: cpuOf(from, one) })));
    return rivals.length === PROVIDERS.length ? [{ plan: id, name, kind: ours.kind, ours, rivals }] : [];
});

// ── The app of a visitor, and its bills ───────────────────────
// GB, and GB a month. `sizes` : the stops of the sliders. All downloads fit in what each of our servers includes
export interface App { projects: number; database: number; files: number; downloads: number }
export const APP_STOPS: Record<keyof App, number[]> = {
    projects: Array.from({ length: 20 }, (_, i) => i + 1),
    database: [1, 5, 10, 25, 50, 100, 200],
    files: [1, 5, 10, 50, 100, 250, 500, 1000],
    downloads: [10, 50, 100, 250, 500, 1000],
};
export const FIRST_APP: App = { projects: 1, database: 5, files: 5, downloads: 50 };

export const gb = (amount: number): string => amount < 1000 ? `${amount} GB` : `${(amount / 1000).toLocaleString('en-US', { maximumFractionDigits: 2 })} TB`;
const cents = (amount: number): number => Math.round(amount * 100) / 100;

// A side of a line : what it is, and its price. The sides are in the order of the bills : ours, then those of `rivals`
export interface Side { text: string; price: number }
export interface Line { icon: string; name: string; sides: Side[] }
export interface Bills { lines: Line[]; totals: number[] }

// `free` : the GB of our own disk which are for data. `price` : of our server, in the zone of its city. `s3` : the zone of its S3 storage
export const billsOf = (match: Match, app: App, at: { free: number; price: number; zone: Zone; s3: Zone }): Bills => {
    const { ours, rivals } = match;
    const { projects, database, files, downloads } = app;
    const more = projects - 1;

    // Ours : on the disk of the server while there is room. Else the cheaper one : all of it on SSD storage, or the files in S3 storage
    const onDisk: Side = { text: 'On the disk of the server', price: 0 };
    const inPlan: Side = { text: `${gb(ours.downloads * 1000)} in the plan`, price: 0 };
    const ssd = (amount: number): Side => {
        const least = Math.max(SSD_STORAGE.least, amount);
        return { text: `${gb(least)} of SSD storage`, price: ssdPriceOf(least, at.zone) };
    };
    const ways: [database: Side, files: Side, downloads: Side][] = [
        [ssd(database + files), { text: 'On the same SSD storage', price: 0 }, inPlan],
        [
            database <= at.free ? onDisk : ssd(database),
            { text: `${gb(Math.ceil(files / S3_STORAGE.block) * S3_STORAGE.block)} of S3 storage`, price: s3PriceOf(files, at.s3) },
            { text: 'From S3 storage', price: cents(downloads / 1000 * S3_STORAGE.downloadPrices[at.s3]) },
        ],
    ];
    const priceOf = (way: Side[]) => way.reduce((all, side) => all + side.price, 0);
    const [ourDatabase, ourFiles, ourDownloads] = database + files <= at.free ? [onDisk, onDisk, inPlan] : ways.sort((a, b) => priceOf(a) - priceOf(b))[0];

    // Theirs
    const has = (part: { included: number; perProject: boolean }) => part.included * (part.perProject ? projects : 1);
    const over = (amount: number, included: number, price: number): Side =>
        ({ text: amount > included ? `${gb(included)} in the plan, ${gb(amount - included)} more` : `${gb(included)} in the plan`, price: cents(Math.max(0, amount - included) * price) });
    const line = (icon: string, name: string, our: Side, their: (rival: Rival) => Side): Line => ({ icon, name, sides: [our, ...rivals.map(their)] });

    const lines: Line[] = [
        line('fa-server', 'The server', { text: `Plan ${match.name}`, price: at.price }, ({ from: { plan }, size: one }) =>
            ({ text: `Server ${one.name} $${one.price}, Pro plan $${plan.price}, less $${plan.credits} of credits`, price: one.price + plan.price - plan.credits })),
        line('fa-cubes', projects === 1 ? '1 project' : `${projects} projects`, { text: more ? 'All on the same server' : 'In the price', price: 0 }, ({ from: { project } }) =>
            ({ text: more ? `${more} more at $${project.price}, ${project.server}` : 'In the price', price: more * project.price })),
        line('fa-database', `${gb(database)} of database`, ourDatabase, ({ from, size: one }) => over(database, one.disk, from.disk.more)),
        line('fa-image', `${gb(files)} of files`, ourFiles, ({ from }) => over(files, has(from.files), from.files.more)),
        line('fa-download', `${gb(downloads)} of downloads a month`, ourDownloads, ({ from }) => over(downloads, has(from.downloads), from.downloads.more)),
    ];
    return { lines, totals: [0, ...rivals.map((_, i) => i + 1)].map(i => cents(lines.reduce((all, one) => all + one.sides[i].price, 0))) };
};
