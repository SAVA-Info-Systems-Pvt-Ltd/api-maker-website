import type { TopicBlockSide, TopicDuel } from './topic-page.types';

/*
 * What the pages of /supabase-compatible-projects share : how their numbers read, the duel which never says API Maker
 * leads when it does not, and the parts of a server in squares of memory.
 */

// What a run of the benchmark tells of the machine at rest (src/app/shared/*-data.ts)
export interface RestOfRun { rest: { containers: readonly { name: string; memory: string }[] } }

// How the numbers read
export const n = (value: number) => Math.round(value).toLocaleString('en-US');
export const one = (value: number) => value.toLocaleString('en-US', { maximumFractionDigits: 1 });
export const ms = (value: number) => `${n(value)} ms`;
export const mb = (value: number) => `${n(value)} MB`;
export const secs = (value: number) => `${one(value)} s`;
export const times = (a: number, b: number) => (a / b >= 100 ? `${Math.round(a / b)}×` : `${(a / b).toFixed(1)}×`);
export const day = (date: string) => new Date(`${date.slice(0, 10)}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export const BENCH_LICENSE = { name: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/' };

// The parts of each side : the name a reader knows, what it does, its color in the squares of memory (as on /compare/supabase)
const PARTS: { test: RegExp; name: string; role: string; tone: number }[] = [
    { test: /^am-db-|^supabase-db$/, name: 'PostgreSQL 17', role: 'database', tone: 1 },
    { test: /^am-redis-/, name: 'Redis', role: 'cache', tone: 2 },
    { test: /^realtime-dev\.supabase-realtime$/, name: 'Realtime', role: 'live updates', tone: 4 },
    { test: /^supabase-storage$/, name: 'Storage', role: 'files', tone: 6 },
    { test: /^supabase-envoy$/, name: 'Envoy', role: 'API gateway', tone: 9 },
    { test: /^supabase-imgproxy$/, name: 'imgproxy', role: 'image resizing', tone: 10 },
    { test: /^supabase-rest$/, name: 'PostgREST', role: 'REST API', tone: 11 },
    { test: /^supabase-auth$/, name: 'Auth', role: 'sign-in', tone: 13 },
    { test: /^supabase-edge-functions$/, name: 'Edge Runtime', role: 'Edge Functions', tone: 4 },
];
const partOf = (container: string) => {
    const part = PARTS.find(item => item.test.test(container));
    if (!part) throw new Error(`compatible-parts.ts : no name for the container ${container}`);
    return part;
};
const toMb = (memory: string) => {
    const value = Number.parseFloat(memory);
    return /GiB|GB/.test(memory) ? value * 1024 : /KiB|kB/.test(memory) ? value / 1024 : value;
};

export function duel(icon: string, label: string, unit: string, better: 'more' | 'less', us: number, them: number, show: (value: number) => string, word: string): TopicDuel {
    if (better === 'more' ? us <= them : us >= them) throw new Error(`compatible-parts.ts : API Maker does not lead on "${label}" : the badge would say it does`);
    return {
        icon,
        label,
        unit,
        better,
        us: { value: us, text: show(us) },
        them: { value: them, text: show(them) },
        lead: `${better === 'more' ? times(us, them) : times(them, us)} ${word}`,
    };
}

// The parts of a side at rest ; engineMb : what API Maker itself held, a process and no container, with what it answers ;
// postgres : the version of the database, where it is not the one of PARTS
export const blockSide = (name: string, side: RestOfRun, engineMb = 0, role = '', postgres?: string): TopicBlockSide => {
    const parts = side.rest.containers.map(container => {
        const part = partOf(container.name);
        return { name: postgres && part.role === 'database' ? postgres : part.name, role: part.role, tone: part.tone, mb: Math.round(toMb(container.memory)) };
    });
    if (engineMb) parts.unshift({ name: 'API Maker', role, tone: 0, mb: Math.round(engineMb) });
    parts.sort((a, b) => (a.tone === 0 ? -1 : b.tone === 0 ? 1 : b.mb - a.mb));
    return { name, total: mb(parts.reduce((sum, part) => sum + part.mb, 0)), parts };
};
