/*
 * The prices of Supabase, as its own page gives them : https://supabase.com/pricing, read on the day of SUPABASE_PRICES.checked.
 * One list, read by the page and the calculator of /supabase-alternative/pricing (topic-pages/supabase-bill/supabase-bill.ts)
 * and by the data files public/json/supabase_pricing.{json,csv} (build-work/datasets.ts). Read the page again before you change
 * a number, and change the day with it. Its Enterprise plan has no public prices, so it is not here.
 */
export const SUPABASE_PRICES = {
    checked: '2026-12-31',
    source: 'https://supabase.com/pricing',
    computeCredits: 10,     // USD a month, on the paid plans : one Micro instance
    plans: { free: 0, pro: 25, team: 599 },
};

export interface ComputeSize {
    name: string;
    usd: number;            // a month
    vcpus: number | null;   // null : a shared CPU
    memoryGB: number;
    direct: number;         // connections to the database : direct, and through the pooler
    pooler: number;
}

export const SUPABASE_COMPUTE: ComputeSize[] = [
    { name: 'Micro', usd: 10, vcpus: null, memoryGB: 1, direct: 60, pooler: 200 },
    { name: 'Small', usd: 15, vcpus: null, memoryGB: 2, direct: 90, pooler: 400 },
    { name: 'Medium', usd: 60, vcpus: null, memoryGB: 4, direct: 120, pooler: 600 },
    { name: 'Large', usd: 110, vcpus: 2, memoryGB: 8, direct: 160, pooler: 800 },
    { name: 'XL', usd: 210, vcpus: 4, memoryGB: 16, direct: 240, pooler: 1_000 },
    { name: '2XL', usd: 410, vcpus: 8, memoryGB: 32, direct: 380, pooler: 1_500 },
    { name: '4XL', usd: 960, vcpus: 16, memoryGB: 64, direct: 480, pooler: 3_000 },
    { name: '8XL', usd: 1_870, vcpus: 32, memoryGB: 128, direct: 490, pooler: 6_000 },
    { name: '12XL', usd: 2_800, vcpus: 48, memoryGB: 192, direct: 500, pooler: 9_000 },
    { name: '16XL', usd: 3_730, vcpus: 64, memoryGB: 256, direct: 500, pooler: 12_000 },
];

// What is counted in a month : how much each plan includes (null : not in the plan), then the price on Pro and Team
export interface Meter {
    item: string;
    unit: string;
    free: number | null;
    pro: number;
    team: number;
    usd: number;            // for each `per` over the quota
    per: number;
}

export const SUPABASE_METERS = {
    users: { item: 'Monthly active users', unit: 'user', free: 50_000, pro: 100_000, team: 100_000, usd: 0.00325, per: 1 },
    sso: { item: 'SAML single sign-on users', unit: 'user', free: null, pro: 50, team: 50, usd: 0.015, per: 1 },
    egress: { item: 'Egress', unit: 'GB', free: 5, pro: 250, team: 250, usd: 0.09, per: 1 },
    cachedEgress: { item: 'Cached egress', unit: 'GB', free: 5, pro: 250, team: 250, usd: 0.03, per: 1 },
    disk: { item: 'Database disk, for each project', unit: 'GB', free: 0.5, pro: 8, team: 8, usd: 0.125, per: 1 },
    files: { item: 'File storage', unit: 'GB', free: 1, pro: 100, team: 100, usd: 0.0213, per: 1 },
    images: { item: 'Image transformations', unit: 'origin image', free: null, pro: 100, team: 100, usd: 5, per: 1_000 },
    connections: { item: 'Realtime peak connections', unit: 'connection', free: 200, pro: 500, team: 500, usd: 10, per: 1_000 },
    messages: { item: 'Realtime messages', unit: 'message', free: 2_000_000, pro: 5_000_000, team: 5_000_000, usd: 2.5, per: 1_000_000 },
    calls: { item: 'Edge Function calls', unit: 'call', free: 500_000, pro: 2_000_000, team: 2_000_000, usd: 2, per: 1_000_000 },
    logs: { item: 'Log ingestion', unit: 'GB', free: 1, pro: 20, team: 20, usd: 0.5, per: 1 },
} satisfies Record<string, Meter>;

// Bought beside a paid plan
export const SUPABASE_ADDONS = {
    domain: { item: 'Custom domain', usd: 10, per: 'domain and project, a month' },
    pitr: { item: 'Point in time recovery', usd: 100, per: '7 days of history, a month' },
    phone: { item: 'A phone as the second factor (MFA)', usd: 75, per: 'the first project, a month ; $10 for each other project' },
    branch: { item: 'Branching', usd: 0.01344, per: 'branch, an hour' },
    drain: { item: 'Log drain', usd: 60, per: 'drain, a month ; and $0.20 per million events, $0.09 per GB of egress' },
};
