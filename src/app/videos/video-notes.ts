import { ENTERPRISE } from '../shared/editions';

/*
 * What a visitor should know beside a video. Only the page of a video shows it (and its Markdown twin), so it is apart from
 * shared/editions.ts, which the home page loads.
 */
export interface VideoNote {
    text: string;
    path: string;   // a page of this website
    label: string;
}

// For the videos which speak of a license key, its price or the trial : recorded before API Maker became open source
const NO_LICENSE: VideoNote = {
    text: 'This video was recorded before API Maker became open source. Today API Maker is free, with no license key.',
    path: '/open-source',
    label: 'API Maker is open source',
};

// Every video was recorded on API Maker Enterprise. A video of the course is about API Maker : when it also shows something of
// Enterprise, its page says what, in one sentence, with a link to /enterprise
const ofEnterprise = (text: string): VideoNote => ({ text, path: ENTERPRISE.path, label: ENTERPRISE.name });
const SIX_DATABASES = ofEnterprise('It also shows SQL Server and Oracle, two databases of Enterprise.');
const ONE_IS_SQL_SERVER = ofEnterprise('One of its databases is SQL Server, which needs Enterprise.');
const EIGHT_LANGUAGES = ofEnterprise('Your code is in TypeScript or JavaScript. The other languages of this video are part of Enterprise.');
const ACROSS_INSTANCES = ofEnterprise('Related rows come from any database of one instance. From one instance to another, as in this video, they need Enterprise.');

// What a visitor should know beside a video, said on its page with a link : what changed since it was recorded, and what it
// shows which is part of Enterprise
export const VIDEO_NOTES: Record<string, VideoNote[]> = {
    'trailer': [ofEnterprise('SQL Server, Oracle and the languages beside TypeScript and JavaScript are part of Enterprise.')],
    'what-is-api-maker': [
        NO_LICENSE, ofEnterprise('SQL Server, Oracle and the languages beside TypeScript and JavaScript are part of Enterprise.'),
    ],
    'how-api-maker-works': [EIGHT_LANGUAGES],
    'full-demo': [ofEnterprise('The IDE, the debugger, Index Maker, analytics and reads from one instance to another are part of Enterprise.')],
    'launchpad-local-mode': [NO_LICENSE],
    'launchpad-cloud-mode': [NO_LICENSE],
    'launchpad-projects': [NO_LICENSE],
    'launchpad-clusters': [NO_LICENSE],
    'launchpad-day-two': [NO_LICENSE],
    'launchpad-databases': [ofEnterprise('SQL Server and Oracle connect to API Maker Enterprise.')],
    'upgrade-every-server': [NO_LICENSE],
    'api-maker-vs-directus': [NO_LICENSE],
    'install-on-ubuntu': [{
        text: 'This video shows an earlier installer. API Maker is open source now, and installs with a desktop app, npm or Docker.',
        path: '/api-maker-one-click-install-options',
        label: 'Install API Maker',
    }],
    'api-maker-vs-supabase': [{
        text: 'Since this video, API Maker answers Supabase\'s own APIs too: a Supabase app runs on it with one import changed.',
        path: '/supabase-alternative',
        label: 'The drop-in replacement for Supabase',
    }],
    'connect-databases': [SIX_DATABASES],
    'table-designer': [SIX_DATABASES],
    'data-types': [SIX_DATABASES],
    'read-apis': [SIX_DATABASES],
    'ssr-data-forms-and-sign-in': [ONE_IS_SQL_SERVER],
    'ssr-storefront': [ONE_IS_SQL_SERVER],
    'relations-and-er-diagram': [ACROSS_INSTANCES],
    'deep-populate': [ACROSS_INSTANCES],
    'virtual-fields': [ACROSS_INSTANCES],
    'find-and-join': [ACROSS_INSTANCES],
    'generated-apis-tour': [ofEnterprise('The Swagger docs at its end are part of Enterprise.')],
    'developer-tools': [ofEnterprise('The Swagger docs it opens with are part of Enterprise.')],
    'security-code-scan': [EIGHT_LANGUAGES],
    'test-cases-in-depth': [EIGHT_LANGUAGES],
    'code-coverage': [EIGHT_LANGUAGES],
    'database-migrations': [EIGHT_LANGUAGES],
    'sandboxes-and-runtimes': [EIGHT_LANGUAGES],
    'schedulers-every-server-and-locks': [EIGHT_LANGUAGES],
    'security-features': [ofEnterprise('Encrypt Strings, sign-in codes by email and the vulnerabilities of your packages are part of Enterprise.')],
};
