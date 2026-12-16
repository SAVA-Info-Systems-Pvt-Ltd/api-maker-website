import { EVENTS_MANAGEMENT } from '../feature-diagram/scenes/events-management.scene';
import { FeatureInfo } from '../feature-page/feature-page.types';
import { V_EVENTS } from '../../videos/data/videos/events';
import { V_WEBSOCKETS } from '../../videos/data/videos/websockets';

export const EVENTS_MANAGEMENT_PAGE: FeatureInfo = {
    slug: 'events-management',
    name: 'Events & Listeners',
    tagline: 'React to API calls with your own listeners, or emit events from any code.',
    summary: 'An event runs a list of listeners, TypeScript functions of yours, after an API call or when your code emits it. The caller always gets its response first. Listeners can emit more events, API Maker stops loops for you, '
        + 'and the code that emits an event gets the output of every listener back.',
    metaTitle: 'Events and Event Listeners for APIs – API Maker',
    metaDescription: 'Run TypeScript event listeners after API calls or on demand, choose which run, get their outputs and chain events without endless loops. Open source.',
    facts: [
        { icon: 'fa-bolt', label: 'Listeners', value: 'TypeScript or JavaScript, as many as you want' },
        { icon: 'fa-play', label: 'Triggered by', value: 'API calls, code or REST' },
        { icon: 'fa-clock-rotate-left', label: 'When', value: 'After the response is sent' },
        { icon: 'fa-shield-halved', label: 'Loops', value: 'Stopped at once' },
    ],
    scene: EVENTS_MANAGEMENT,
    points: [
        {
            icon: 'fa-plug',
            title: 'Triggered by any API',
            text: 'Attach an event to generated, schema, custom or system APIs: it runs after every call, with the response '
                + 'as its data.',
        },
        {
            icon: 'fa-reply',
            title: 'Outputs come back',
            text: 'emitEvent returns the output of each listener that ran, so a custom API can use the result of the workflow it started.',
        },
        {
            icon: 'fa-globe',
            title: 'From other systems',
            text: 'The emit-event system API runs an event over REST, with the same data and the same choice of listeners.',
        },
    ],
    snippets: [
        {
            title: 'A listener of the event order-paid',
            file: 'listener.ts',
            code: [
                'import * as T from \'types\';',
                '',
                'async function main(g: T.IAMGlobal) {',
                '    const order = g.req.eventData;',
                '    await g.sys.db.saveSingleOrMultiple({',
                '        instance: \'mongodb\', database: \'shop\', collection: \'notifications\',',
                '        saveData: { customer_id: order.customer_id, text: `Order ${order._id} is paid.` },',
                '    });',
                '}',
                'module.exports = main;',
            ].join('\n'),
        },
        {
            title: 'Resend a receipt: run one listener of an event',
            file: 'resend-receipt.ts',
            code: [
                'import * as T from \'types\';',
                '',
                'async function main(g: T.IAMGlobal) {',
                '    const order = g.req.body;',
                '    // Only send-receipt runs : update-stock does not take the stock twice',
                '    const out = await g.sys.system.emitEvent(\'order-placed\', order, [\'send-receipt\']);',
                '    return out.outputArr[0].output; // { listenerName, output } of each listener that ran',
                '}',
                'module.exports = main;',
            ].join('\n'),
        },
    ],
    useCase: {
        title: 'After an order is placed',
        text: 'The order API answers the shop at once. Then the event order-placed records a notification for the customer, sends '
            + 'the receipt and updates the stock, and a low stock emits stock-low, whose listener orders more from the supplier.',
    },
    videos: [V_EVENTS, V_WEBSOCKETS],
    limits: [
        'Events run after the response, so they can not change it. Use a post hook for that.',
        'Each listener has a time limit in minutes: split long work into several listeners or events.',
    ],
    supabase: {
        text: 'The database webhooks of a moved project keep working: API Maker delivers them. Events do the same for its own APIs, with '
            + 'several listeners per event and the output of each one.',
        path: '/supabase-alternative/realtime',
        label: 'Realtime and webhooks on API Maker',
    },
    faqs: [
        {
            q: 'Do events slow down my APIs?',
            a: 'No. The response is written first. Events, WebSocket notifications and logs run after it.',
        },
        {
            q: 'Can I run only some listeners of an event?',
            a: 'Yes. Pass their names to g.sys.system.emitEvent or to the emit-event system API. A name that does not exist is an error.',
        },
        {
            q: 'How do I push an event to web and mobile apps?',
            a: 'With WebSockets: apps register for an API or a custom WebSocket event, and g.sys.system.emitEventWS pushes to them.',
        },
    ],
    docs: [
        { label: 'Events', url: 'https://docs.apimaker.dev/v4/docs/apis-all/events/user-created-events-api.html' },
        { label: 'Emit event API', url: 'https://docs.apimaker.dev/v4/docs/apis-all/system-apis/system-generated-emit-event-api.html' },
    ],
    related: ['websockets', 'schedule', 'hooks'],
};
