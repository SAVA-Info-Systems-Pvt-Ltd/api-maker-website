import { PLAN_SERVERS, gbText, planPriceIn, ssdPriceOf } from './pricing.content';
import type { Zone } from './pricing.content';

/*
 * Five everyday apps, and what each of them costs a month on API Maker Cloud, at Supabase and at Appwrite.
 *
 * Each story has the plan of ours which suits it. At the two others it gets the cheapest plan and server they sell for it, and what depends on use is counted
 * in their favour : every download over the plan of Supabase at its lowest price, and nothing for functions, messages, logs, or the reads and writes of a
 * database. The page says so (.pr-how), and where one of them has a cheaper way (`note`). A story where they would cost less belongs here just as well.
 *
 * Their prices were read on the day in PRICES_READ, from the pages in SOURCES. Before a change read all of them again, and change the day with it.
 */
export const PRICES_READ = '28 December 2026';
export const SOURCES = [
    { name: 'Supabase pricing', url: 'https://supabase.com/pricing' },
    { name: 'Supabase servers', url: 'https://supabase.com/docs/guides/platform/compute-and-disk' },
    { name: 'Appwrite pricing', url: 'https://appwrite.io/pricing' },
    { name: 'Appwrite servers', url: 'https://appwrite.io/docs/products/databases/postgresql' },
];

// ── What an app needs ─────────────────────────────────────────
// Data, files and downloads in GB (downloads : a month), for all the apps together. `people` : who sign in every month. `memory` : the least a server needs, in GB
interface Needs { apps: number; people: number; database: number; files: number; downloads: number; memory: number }
type Part = 'server' | 'apps' | 'people' | 'data' | 'downloads';
interface Story {
    id: string;
    icon: string;
    cat: string;            // its colour (data-cat)
    name: string;
    title: string;
    text: string;
    facts: { value: string; name: string }[];
    needs: Needs;
    names: Partial<Record<Part, string>>; // the lines of its bills
    ours: { plan: string; name: string; ssd?: number };
    who: string;
    why: string;
}

const STORIES: Story[] = [
    {
        id: 'agency', icon: 'fa-cubes', cat: 'team', name: '10 client apps',
        title: 'An agency runs 10 apps for its clients',
        text: 'A bookshop, a doctor, a builder and seven more. Each app has its own database, logins and files.',
        facts: [{ value: '10', name: 'apps' }, { value: '25 GB', name: 'data and files' }, { value: '200 GB', name: 'downloads a month' }],
        needs: { apps: 10, people: 5000, database: 5, files: 20, downloads: 200, memory: 1 },
        names: { apps: '9 more apps', data: '25 GB of data and files' },
        ours: { plan: 'pro', name: 'Pro' },
        who: 'the agency', why: 'All ten share one server, and the eleventh costs nothing either.',
    },
    {
        id: 'booking', icon: 'fa-calendar-check', cat: 'data', name: 'Booking app',
        title: 'A hair salon takes bookings online',
        text: 'Customers pick a free hour on their phone, and look at photos of haircuts.',
        facts: [{ value: '500', name: 'customers' }, { value: '3 GB', name: 'data and photos' }, { value: '20 GB', name: 'downloads a month' }],
        needs: { apps: 1, people: 500, database: 1, files: 2, downloads: 20, memory: 1 },
        names: { people: '500 customers', data: '3 GB of data and photos' },
        ours: { plan: 'lite', name: 'Lite' },
        who: 'the salon', why: 'One small server runs the app, its database and its website.',
    },
    {
        id: 'lessons', icon: 'fa-circle-play', cat: 'security', name: 'Video lessons',
        title: 'A cooking school sells video lessons',
        text: '1,000 students watch 4 hours a month each. An hour of HD video is about 0.75 GB.',
        facts: [{ value: '1,000', name: 'students' }, { value: '40 GB', name: 'videos' }, { value: '3 TB', name: 'watched a month' }],
        needs: { apps: 1, people: 1000, database: 1, files: 40, downloads: 3000, memory: 1 },
        names: { data: '40 GB of videos', downloads: '3 TB watched' },
        ours: { plan: 'pro', name: 'Pro' },
        who: 'the school', why: 'A server comes with terabytes of downloads, and they are in its price.',
    },
    {
        id: 'game', icon: 'fa-trophy', cat: 'extensions', name: 'Popular game',
        title: 'A quiz game gets popular',
        text: '300,000 people sign in every month, to play and to see who is first.',
        facts: [{ value: '300,000', name: 'players a month' }, { value: '5 GB', name: 'names and scores' }, { value: '200 GB', name: 'downloads a month' }],
        needs: { apps: 1, people: 300000, database: 5, files: 0, downloads: 200, memory: 1 },
        names: { people: '300,000 players', data: '5 GB of names and scores' },
        ours: { plan: 'business', name: 'Business' },
        who: 'its studio', why: 'We count servers, never people. One more player costs nothing.',
    },
    {
        id: 'reports', icon: 'fa-truck', cat: 'operations', name: 'Fast reports',
        title: 'A delivery company looks at its numbers all day',
        text: 'Every order of five years is in one database. To answer fast, it needs a server with a lot of memory.',
        facts: [{ value: '80 GB', name: 'orders' }, { value: '16 GB', name: 'memory, or more' }, { value: '30', name: 'people in the office' }],
        needs: { apps: 1, people: 30, database: 80, files: 0, downloads: 50, memory: 16 },
        names: { people: '30 people', data: '80 GB of orders' },
        ours: { plan: 'memory-plus', name: 'Memory Plus', ssd: 100 },
        who: 'the company', why: 'High Memory servers are made for this: a lot of memory at a small price.',
    },
];

// ── The bills ─────────────────────────────────────────────────
export interface Line { name: string; text: string; price: number }
// `isOpen` : a part of it has no public price, so it costs at least this. `less` : what we save a visitor in a month
export interface Bill { id: string; name: string; plan: string; lines: Line[]; total: number; isOpen?: boolean; note?: string; less: number }
// `next` : the lower one of the two others. `saves` : what a visitor saves in a year, next to those of them which cost more than we do
export interface StoryBills extends Omit<Story, 'needs' | 'names' | 'ours'> { bills: Bill[]; next: Bill; saves: { amount: number; isLeast?: boolean; next: string }[] }

type Side = Omit<Line, 'name'>;
type Sides = Record<Part, Side>;
const cents = (amount: number): number => Math.round(amount * 100) / 100;
const free = (text = 'In the price'): Side => ({ text, price: 0 });
// So much is in the plan, then a price for every `block` more
const over = (amount: number, included: number, block: number, price: number, text: string): Side =>
    amount > included ? { text, price: cents(Math.ceil((amount - included) / block) * price) } : free();
// A line which costs something is never left out, also without a name of its story
const NAMES: Record<Part, string> = { server: 'Plan and server', apps: 'More apps', people: 'People', data: 'Data and files', downloads: 'Downloads' };
const both = (a: Side, b: Side): Side => ({ text: (a.price ? a : b).text, price: cents(a.price + b.price) });

const oursOf = ({ ours: { plan, ssd = 0 }, needs }: Story, zone: Zone): Sides => {
    const has = PLAN_SERVERS[plan];
    return {
        server: { text: `${has.memory} GB of memory, ${has.vcpu} CPU`, price: planPriceIn(plan, zone) },
        apps: free('On the same server'),
        people: free('Not counted'),
        data: ssd ? { text: `On ${gbText(ssd)} of SSD storage`, price: ssdPriceOf(ssd, zone) } : free('On the disk of the server'),
        downloads: free(`${gbText(has.downloads * 1000)} in the price, ${gbText(needs.downloads)} used`),
    };
};

// Its Pro plan has $10 of credits, the price of one Micro server. The sizes : those a story here can need
const SUPABASE_PRO = 25;
const SUPABASE_CREDITS = 10;
const SUPABASE_SERVERS = [{ name: 'Micro', memory: 1, cpu: 'shared CPU', price: 10 }, { name: 'XL', memory: 16, cpu: '4 CPU', price: 210 }];
const supabaseOf = ({ needs }: Story): Sides => {
    const server = SUPABASE_SERVERS.find(one => one.memory >= needs.memory)!;
    return {
        server: { text: `${server.name} server, ${server.memory} GB of memory, ${server.cpu}`, price: SUPABASE_PRO - SUPABASE_CREDITS + server.price },
        apps: { text: '$10 for each, on its own Micro server', price: (needs.apps - 1) * 10 },
        people: over(needs.people, 100000, 1, 0.00325, '100,000 in the price, then $3.25 for 1,000'),
        data: both(over(needs.database, 8 * needs.apps, 1, 0.125, '8 GB in the price, then $0.125 a GB'), over(needs.files, 100, 1, 0.0213, '100 GB in the price, then $0.0213 a GB')),
        // 250 GB, and 250 GB more from its cache, which is also the lower price
        downloads: over(needs.downloads, 500, 1, 0.03, '500 GB in the price, then $0.03 a GB'),
    };
};

// A plan of Appwrite gives all of this to each app. Its serverless database has no price of its own, and its data counts as storage
const APPWRITE_PLANS = {
    pro: { price: 25, app: 15, people: 200000, storage: 150, downloads: 2000 },
    // Sold in 36 countries only
    start: { price: 10, app: 5, people: 100000, storage: 40, downloads: 80 },
};
// The smallest server with 16 GB. "The Pro plan allows the four smallest", up to 8 GB, and the plan above has no public price
const APPWRITE_LARGE = { memory: 16, disk: 500, price: 160 };
const appwriteOf = ({ needs }: Story, plan: keyof typeof APPWRITE_PLANS = 'pro'): Sides => {
    const { price, app, people, storage, downloads } = APPWRITE_PLANS[plan];
    const { apps } = needs;
    const isLarge = needs.memory > 1;
    return {
        server: isLarge ? { text: `Business server, ${APPWRITE_LARGE.memory} GB of memory, 4 CPU`, price: APPWRITE_LARGE.price } : { text: 'With a serverless database', price },
        apps: { text: `$${app} for each`, price: (apps - 1) * app },
        people: over(needs.people, people * apps, 1000, 3, `${people.toLocaleString('en-US')} in the price, then $3 for 1,000`),
        data: isLarge ? over(needs.database, APPWRITE_LARGE.disk, 1, 0.125, '') : over(needs.database + needs.files, storage * apps, 100, 2.8, `${storage} GB in the price, then $2.80 for 100 GB`),
        downloads: over(needs.downloads, downloads * apps, 100, 15, `${gbText(downloads)} in the price, then $15 for 100 GB`),
    };
};

const totalOf = (sides: Sides): number => cents(Object.values(sides).reduce((all, one) => all + one.price, 0));

// Two of the same amount are said once
const savesOf = (others: Bill[]): StoryBills['saves'] => new Set(others.map(one => one.less)).size === 1 && !others.some(one => one.isOpen)
    ? [{ amount: others[0].less * 12, next: others.map(one => one.name).join(' and ') }]
    : others.map(one => ({ amount: one.less * 12, isLeast: one.isOpen, next: one.name }));

// `zone` : of the city a visitor chose, for our prices
export const storiesIn = (zone: Zone): StoryBills[] => STORIES.map(story => {
    const { names, needs, ours, ...words } = story;
    const own = oursOf(story, zone);
    const ownTotal = totalOf(own);
    const bill = (id: string, name: string, plan: string, sides: Sides, more: Partial<Bill> = {}): Bill => ({
        id, name, plan, total: totalOf(sides), less: cents(totalOf(sides) - ownTotal), ...more,
        // The lines of the story, and any other one which costs something
        lines: (Object.keys(sides) as Part[]).filter(part => part === 'server' || names[part] || sides[part].price).map(part => ({ name: names[part] ?? NAMES[part], ...sides[part] })),
    });
    const isLarge = needs.memory > 1;
    const start = totalOf(appwriteOf(story, 'start'));
    const appwrite = appwriteOf(story);
    const others = [
        bill('supabase', 'Supabase', 'Pro', supabaseOf(story)),
        bill('appwrite', 'Appwrite', isLarge ? 'Above Pro' : 'Pro', appwrite, {
            isOpen: isLarge,
            note: isLarge ? 'And a plan above Pro, at a price on request.' : start < totalOf(appwrite) ? `Its Start plan, sold in 36 countries (India is one), makes this $${start}.` : undefined,
        }),
    ];
    return { ...words, bills: [bill('api-maker', 'API Maker Cloud', ours.name, own), ...others], next: others.reduce((least, one) => one.total < least.total ? one : least), saves: savesOf(others.filter(one => one.less > 0)) };
});
