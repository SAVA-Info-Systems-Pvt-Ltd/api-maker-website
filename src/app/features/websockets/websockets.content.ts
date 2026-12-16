import { WEBSOCKETS } from '../feature-diagram/scenes/websockets.scene';
import { FeatureInfo } from '../feature-page/feature-page.types';
import { WS_DOCS, WS_LARGEST, WS_LIMIT_TEXT, WS_PER_CLIENT_KB, WS_RESTART_TEXT, WS_SMALLEST, wsClients } from '../../shared/websocket-benchmark';
import { V_SCALE_OUT } from '../../videos/data/videos/scale-out';
import { V_WEBSOCKETS } from '../../videos/data/videos/websockets';

export const WEBSOCKETS_PAGE: FeatureInfo = {
    slug: 'websockets',
    name: 'WebSockets',
    tagline: 'Live updates for web and mobile apps: subscribe to any API or your own events, get only what matches.',
    summary: 'Apps connect over WebSocket with their tokens and register for an API, a table or a custom event, with a condition on '
        + 'the response. After each successful call, API Maker pushes the data to the registrations that match, on whichever server '
        + 'holds the socket. No polling, and no socket server to build.',
    metaTitle: 'WebSocket Notifications for Web and Mobile Apps – API Maker',
    metaDescription: 'Open source WebSocket API for web and mobile apps: register for APIs, tables and your events, with a condition, across servers through Redis.',
    facts: [
        { icon: 'fa-plug', label: 'Connect with', value: 'API user token and user token' },
        { icon: 'fa-satellite-dish', label: 'Register for', value: 'Tables, custom and system APIs, your events' },
        { icon: 'fa-filter', label: 'Delivery', value: 'Only when the condition matches' },
        { icon: 'fa-server', label: 'Scale', value: `${wsClients(WS_LARGEST.clients)} clients on one ${WS_LARGEST.ramGB} GB server` },
    ],
    scene: WEBSOCKETS,
    points: [
        {
            icon: 'fa-satellite-dish',
            title: 'Subscribe to any API',
            text: 'Register for the generated and schema APIs of a table, a custom API, a system API or a custom WebSocket event. '
                + 'Each registration gets an eventId.',
        },
        {
            icon: 'fa-filter',
            title: 'Only what matters',
            text: 'A condition on the response picks the calls that notify a socket, and select picks the fields it receives. '
                + 'A kitchen screen gets the orders of its own store only.',
        },
        {
            icon: 'fa-bolt',
            title: 'Your own events',
            text: 'Create a custom WebSocket event and push it from any code with g.sys.system.emitEventWS(name, data), or from '
                + 'another system with the emit-event-ws system API. It returns how many sockets it reached.',
        },
    ],
    snippets: [
        {
            title: 'A kitchen screen: connect, register, listen',
            file: 'kitchen-screen.js',
            code: [
                'const ws = new WebSocket(\'wss://ws.example.com/\'',
                '    + \'?x-am-authorization=\' + encodeURIComponent(apiUserToken)',
                '    + \'&x-am-user-authorization=\' + encodeURIComponent(userToken));',
                '',
                'ws.onmessage = e => {',
                '    const msg = JSON.parse(e.data);',
                '    if (msg.type === \'CONNECTED\') {',
                '        ws.send(JSON.stringify({',
                '            objType: \'REGISTER\',',
                '            onEvents: [{',
                '                eventType: \'INSTANCES\',',
                '                apiName: \'SCHEMA_POST_BULK_INSERT\',',
                '                instance: \'shop\', database: \'main\', collection: \'orders\',',
                '                condition: { conditionType: \'RESPONSE\', criteria: { store_id: 7 } },',
                '                select: { _id: 1, items: 1 },',
                '                getEventData: true,',
                '            }],',
                '        }));',
                '    }',
                '    if (msg.type === \'REGISTER\') console.log(msg.response.invalidOnEvents); // refused ones, with their errors',
                '    if (msg.type === \'NOTIFICATION\') showOrder(msg.response.eventData);',
                '};',
            ].join('\n'),
            note: 'First add the WebSocket event of this API in API Info → WebSocket Events: registering for an API without one is refused.',
        },
        {
            title: 'Push your own event from a custom API',
            file: 'order-ready.ts',
            code: [
                'import * as T from \'types\';',
                '',
                'async function main(g: T.IAMGlobal) {',
                '    const { store_id, order_id } = g.req.body;',
                '    // Reaches the sockets registered for order-ready with criteria { store_id }',
                '    const reached = await g.sys.system.emitEventWS(\'order-ready\', { store_id, order_id });',
                '    return { reached };',
                '}',
                'module.exports = main;',
            ].join('\n'),
            note: 'The app registers with eventType: \'CUSTOM_WS_EVENTS\' and apiName: \'order-ready\'. Delivery is an exact match on the '
                + 'criteria: to reach several users, register them with the same criteria or emit once per user.',
        },
    ],
    useCase: {
        title: 'A live kitchen screen',
        text: 'When an order is saved, the screen of its store shows it at once, the other stores see nothing, and the manager app '
            + 'gets "order ready" as soon as the kitchen marks it. Nothing polls, and the web servers can be many.',
    },
    videos: [V_WEBSOCKETS, V_SCALE_OUT],
    limits: [
        'A condition compares flat values of the response: nested objects are not supported in its criteria.',
        'No notification is sent for a call that fails before its response, for example when a pre hook throws.',
        'Leave memory free on a server full of clients: after a restart they all come back in the same seconds, and are let in a few at a time.',
    ],
    supabase: {
        text: 'The channels of supabase-js keep working at /realtime/v1: database changes, broadcast and presence. These WebSockets are a '
            + 'second door: they notify on API calls, with a condition on the answer and the fields you select.',
        path: '/supabase-alternative/realtime',
        label: 'Supabase Realtime on API Maker',
    },
    faqs: [
        {
            q: 'Do WebSocket notifications slow down my APIs?',
            a: 'No. The response is written first. Events, WebSocket notifications and logs run after it.',
        },
        {
            q: 'How many WebSocket clients can one server hold?',
            a: `As many as its memory has room for: about ${WS_PER_CLIENT_KB} KB per client with both tokens and one registration. Measured: `
                + `${wsClients(WS_SMALLEST.clients)} clients on ${WS_SMALLEST.vcpus} vCPU and ${WS_SMALLEST.ramGB} GB, ${wsClients(WS_LARGEST.clients)} on `
                + `${WS_LARGEST.vcpus} vCPUs and ${WS_LARGEST.ramGB} GB, with MongoDB and Redis on the same server.${WS_LIMIT_TEXT}`,
        },
        {
            q: 'Are calls made from my code notified too?',
            a: 'Yes. A save made by a custom API, a hook or a listener notifies the sockets just like a call from an app.',
        },
    ],
    docs: [
        { label: 'WebSocket events', url: 'https://docs.apimaker.dev/v4/docs/pages/web-socket-event-page.html' },
        { label: 'Emit event WS API', url: 'https://docs.apimaker.dev/v4/docs/apis-all/system-apis/system-generated-emit-event-ws-api.html' },
        { label: 'WebSocket benchmarks', url: `${WS_DOCS}/index.html` },
        { label: 'Scale to N users', url: `${WS_DOCS}/scaling.html` },
    ],
    related: ['events-management', 'hooks', 'custom-api'],
};
