/*
 * What the plan Free of API Maker Cloud gives, in numbers.
 *
 * The team sets them there (Free Plan, "What it gives"), and the page asks for the ones of now (`askFreePlan`). The numbers here are on the page until
 * the answer comes, and they are what search engines read : the defaults of the Cloud (its class FreePlan). Change both.
 */
export interface FreePlan {
    storageMB: number;          // websites and files together
    databaseMB: number;
    sandboxes: number;
    sandboxMemoryMB: number;
    sandboxDiskMB: number;
    apiCalls: number;           // a month
    emails: number;             // a month. 0 : none
    domains: number;            // of your own. 0 : none
    pauseAfterDays: number;     // days nobody uses it. 0 : never
    deleteAfterDays: number;
    hasPlace?: boolean;         // false : all places are taken, and somebody who signs up waits for one
}

export const FREE_PLAN: FreePlan = {
    storageMB: 2048, databaseMB: 500, sandboxes: 1, sandboxMemoryMB: 128, sandboxDiskMB: 500, apiCalls: 100_000, emails: 100, domains: 3, pauseAfterDays: 7, deleteAfterDays: 90,
};

// 2 GB, 500 MB : the number and its unit
export const sizeParts = (mb: number): [string, string] => mb >= 1024 ? [`${Math.round(mb / 102.4) / 10}`, 'GB'] : [`${mb}`, 'MB'];
export const sizeText = (mb: number): string => sizeParts(mb).join(' ');

// The public prices of API Maker Cloud. Its own website reads them too
const PRICES_URL = 'https://sava.be.apimaker.dev/api/custom-api/admin/cloud/prices';

// The numbers of now. Nothing without all of them : the plan is switched off, the Cloud does not know it yet, or there is no answer
export const askFreePlan = async (): Promise<FreePlan | null> => {
    try {
        const response = await fetch(PRICES_URL, { signal: AbortSignal.timeout(8000) });
        const free = response.ok ? (await response.json())?.data?.free : null;
        return free && Object.keys(FREE_PLAN).every(key => Number.isFinite(free[key])) ? free : null;
    } catch {
        return null;
    }
};
