import { BENCH_SERVERS } from '../../shared/benchmark-data';
import { SUPABASE_ADDONS as ADDONS, SUPABASE_COMPUTE, SUPABASE_METERS as METERS, SUPABASE_PRICES } from '../../shared/supabase-pricing-data';
import type { Meter } from '../../shared/supabase-pricing-data';

/*
 * What a month on the Pro plan of Supabase costs, by its own price list (shared/supabase-pricing-data.ts) and the pages below
 * https://supabase.com/docs/guides/platform/manage-your-usage.
 * Connections, messages and function calls are billed by whole packages : a started one counts.
 */
export const PRICES_READ = new Date(`${SUPABASE_PRICES.checked}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

// The calculator goes up to 4XL
export const COMPUTE: { name: string; price: number; ram: string }[] = SUPABASE_COMPUTE.slice(0, 7).map(size => ({
    name: size.name, price: size.usd, ram: `${size.memoryGB} GB, ${size.vcpus ? `${size.vcpus} vCPUs` : 'shared CPU'}`,
}));
const PLAN = SUPABASE_PRICES.plans.pro;
const CREDIT = SUPABASE_PRICES.computeCredits;
const MILLION = 1_000_000;

export const USERS = [1_000, 5_000, 10_000, 25_000, 50_000, 100_000, 125_000, 150_000, 200_000, 300_000, 500_000, 1_000_000];
export const EGRESS = [10, 50, 100, 250, 500, 750, 1_000, 2_000, 5_000, 10_000];
export const FILES = [1, 10, 50, 100, 250, 500, 1_000, 2_000, 5_000];
export const DISK = [8, 16, 32, 64, 128, 256, 512, 1_000];
export const MESSAGES = [0, 1, 5, 10, 25, 50, 100, 250, 500];               // million a month
export const CONNECTIONS = [0, 200, 500, 1_000, 2_000, 5_000, 10_000];      // at the busiest moment
export const CALLS = [0, 1, 2, 5, 10, 25, 50, 100];                         // million a month

export interface Usage {
    compute: number;    // index of COMPUTE
    users: number;
    egress: number;
    files: number;
    disk: number;
    messages: number;
    connections: number;
    calls: number;
    domain: boolean;
    pitr: boolean;      // point in time recovery, 7 days
    phone: boolean;     // a phone as the second factor
}

export interface BillLine {
    label: string;
    text: string;       // how it is counted
    price: number;
}

const over = (used: number, included: number) => Math.max(0, used - included);
const byUse = (used: number, meter: Meter) => (over(used, meter.pro) / meter.per) * meter.usd;
const byPackage = (used: number, meter: Meter) => Math.ceil(over(used, meter.pro) / meter.per) * meter.usd;

export function billOf(use: Usage): BillLine[] {
    const compute = COMPUTE[use.compute];
    const lines: BillLine[] = [
        { label: 'The Pro plan', text: 'one project', price: PLAN },
        { label: `Compute, ${compute.name}`, text: `$${compute.price}, less $${CREDIT} of credits`, price: Math.max(0, compute.price - CREDIT) },
        { label: 'Users', text: 'over 100,000 a month, $0.00325 each', price: byUse(use.users, METERS.users) },
        { label: 'Data sent', text: 'over 250 GB, $0.09 a GB', price: byUse(use.egress, METERS.egress) },
        { label: 'Files', text: 'over 100 GB, $0.0213 a GB', price: byUse(use.files, METERS.files) },
        { label: 'Database disk', text: 'over 8 GB, $0.125 a GB', price: byUse(use.disk, METERS.disk) },
        { label: 'Realtime messages', text: 'over 5 million, $2.50 a million', price: byPackage(use.messages * MILLION, METERS.messages) },
        { label: 'Realtime connections', text: 'over 500 at once, $10 a thousand', price: byPackage(use.connections, METERS.connections) },
        { label: 'Function calls', text: 'over 2 million, $2 a million', price: byPackage(use.calls * MILLION, METERS.calls) },
    ];
    if (use.domain) lines.push({ label: 'Your own domain', text: 'a month, for one project', price: ADDONS.domain.usd });
    if (use.pitr) lines.push({ label: 'Point in time recovery', text: '7 days', price: ADDONS.pitr.usd });
    if (use.phone) lines.push({ label: 'A phone as the second factor', text: 'the first project', price: ADDONS.phone.usd });
    return lines;
}

export const totalOf = (lines: BillLine[]) => lines.reduce((sum, line) => sum + line.price, 0);
export const money = (n: number) => `$${n.toLocaleString('en-US', n % 1 && n < 100 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 0 })}`;
export const count = (n: number) => (n >= 1_000_000 ? `${(n / 1_000_000).toLocaleString('en-US')} million` : n.toLocaleString('en-US'));
export const gigabytes = (n: number) => (n >= 1_000 ? `${(n / 1_000).toLocaleString('en-US')} TB` : `${n} GB`);
export const millions = (n: number) => (n ? `${n} million` : 'none');

// A server of our benchmarks which holds the database of that compute size, and API Maker and Redis beside it : twice the memory.
// None is as large as the last sizes need.
export function serverFor(index: number): { name: string; price: number } | undefined {
    const ram = parseInt(COMPUTE[index].ram, 10) * 2;
    const server = [...BENCH_SERVERS].sort((a, b) => a.price - b.price).find(s => s.ramGB >= ram);
    return server && { name: `${server.vcpus} vCPU, ${server.ramGB} GB of memory`, price: server.price };
}

// What the page shows before anyone moves a slider : a growing app, over the quotas of the plan in a few places
export const START_USAGE: Usage = {
    compute: 1, users: 50_000, egress: 500, files: 250, disk: 16, messages: 10, connections: 1_000, calls: 5, domain: true, pitr: false, phone: false,
};
