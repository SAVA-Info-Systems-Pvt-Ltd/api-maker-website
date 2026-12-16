import { DOCUMENT } from '@angular/common';
import { Component, ElementRef, afterRender, computed, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FooterComponent } from '../footer/footer.component';
import { SeoService } from '../shared/seo.service';

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';
type OpGroup = 'read' | 'write' | 'remove';
type PartKey = 'host' | 'userPath' | 'instance' | 'database' | 'table';

interface Operation {
    id: string;
    name: string;
    method: Method;
    path: string;
    /** Optional end of the path, shown dimmed : `/:primaryKey`. */
    optional?: string;
    does: string;
    group: OpGroup;
    mongoOnly?: boolean;
    /** The docs page : auto-generated-schema-based-<doc>-api.html */
    doc: string;
    /** What the URL builder puts after the table, and the body it sends. */
    sample: string;
    body?: string;
}

interface SystemApi {
    path: string;
    does: string;
    /** The docs page, when it is not system-generated-<path>-api.html */
    doc?: string;
}

const DOCS = 'https://docs.apimaker.dev/v4/docs';

/*
 * Every route API Maker v4 serves. Keep it in sync with the docs (apis-all/overview.md) and the code : the operations of
 * a table (am-core/src/consts.rs, API_NAMES ; am-core/assets/routes.json) and the paths of the system APIs
 * (am-core/src/system/mod.rs).
 */
@Component({
    selector: 'app-platfromtree',
    standalone: true,
    imports: [FooterComponent, RouterLink],
    templateUrl: './platfromtree.component.html',
    styleUrl: './platfromtree.component.scss'
})
export class PlatfromtreeComponent {
    private readonly document = inject(DOCUMENT);

    readonly docs = DOCS;

    // The families of URLs, as one tree. Each row jumps to its section.
    readonly families = [
        { root: '/api/schema', rest: '/<user-path>/<instance>/<database>/<table>/…', does: 'Table APIs. Every write is checked by the schema.', badge: '14 to 17 per table', target: 'tables' },
        { root: '/api/gen', rest: '/<user-path>/<instance>/<database>/<table>/…', does: 'The same table APIs. Data passes as it is.', badge: '14 to 17 per table', target: 'schema-or-gen' },
        { root: '/api/custom-api', rest: '/<user-path>/<your path>', does: 'Your own code, in TypeScript.', badge: 'Yours', target: 'code' },
        { root: '/api/system-api', rest: '/<user-path>/<tool>', does: 'Ready-made tools, all POST.', badge: '22 tools', target: 'system' },
        { root: 'wss://', rest: '<your host>/?x-am-authorization=<token>', does: 'Live messages pushed to your apps.', badge: 'WebSockets', target: 'code' },
    ].map(f => ({ ...f, parts: f.rest.split(/(?=\/)/) })); // the parts : a narrow screen wraps the path at its slashes

    readonly groups: { key: OpGroup; name: string; hint: string }[] = [
        { key: 'read', name: 'Read', hint: 'Get rows, count them, or find unique values.' },
        { key: 'write', name: 'Write', hint: 'Insert and change rows.' },
        { key: 'remove', name: 'Remove', hint: 'Delete rows.' },
    ];

    readonly operations: Operation[] = [
        { id: 'get-all', name: 'Get all', method: 'GET', path: '/', does: 'Rows of the table. Filter, sort and page them with query params.', group: 'read', doc: 'get-all', sample: '?limit=10' },
        { id: 'get-all-stream', name: 'Get all by stream', method: 'GET', path: '/stream', does: 'Same as get all, sent as rows are read. For exports and big tables.', group: 'read', doc: 'get-all-by-stream', sample: '/stream' },
        { id: 'get-by-id', name: 'Get by id', method: 'GET', path: '/get-by-id/:id', optional: '/:primaryKey', does: 'One row by its primary key, or by another column.', group: 'read', doc: 'get-by-id', sample: '/get-by-id/42' },
        { id: 'query', name: 'Query', method: 'POST', path: '/query', does: 'Find rows with a JSON body : find, select, sort, skip, limit, deep.', group: 'read', doc: 'query-for-get-data', sample: '/query', body: '{ "find": { "status": "ACTIVE" }, "limit": 10 }' },
        { id: 'query-stream', name: 'Query by stream', method: 'POST', path: '/query-stream', does: 'Same as query, sent as rows are read.', group: 'read', doc: 'query-for-get-data-by-stream', sample: '/query-stream', body: '{ "find": { "status": "ACTIVE" } }' },
        { id: 'count', name: 'Count', method: 'POST', path: '/count', does: 'How many rows match a find.', group: 'read', doc: 'count', sample: '/count', body: '{ "find": { "status": "ACTIVE" } }' },
        { id: 'distinct', name: 'Distinct', method: 'GET', path: '/distinct/:field', optional: '/:order', does: 'The unique values of a column.', group: 'read', doc: 'distinct', sample: '/distinct/status' },
        { id: 'distinct-query', name: 'Distinct with query', method: 'POST', path: '/distinct/:field', optional: '/:order', does: 'The unique values of a column, among the rows that match a find.', group: 'read', doc: 'distinct-with-query', sample: '/distinct/status', body: '{ "find": { "price": 2 } }' },
        { id: 'aggregate', name: 'Aggregate', method: 'POST', path: '/aggregate', does: 'Run a MongoDB aggregation pipeline.', group: 'read', mongoOnly: true, doc: 'aggregate', sample: '/aggregate', body: '[{ "$match": { "status": "ACTIVE" } }, { "$count": "total" }]' },
        { id: 'save', name: 'Save single or multiple', method: 'POST', path: '/save-single-or-multiple', does: 'Insert one row, or a list of rows.', group: 'write', doc: 'save-single-or-multiple', sample: '/save-single-or-multiple', body: '{ "name": "Pen", "price": 2 }' },
        { id: 'master-save', name: 'Master save', method: 'POST', path: '/master-save', does: 'Save a row with its related rows in other tables, in one call.', group: 'write', doc: 'master-save', sample: '/master-save', body: '{ "name": "Pen", "price": 2 }' },
        { id: 'update-by-id', name: 'Update by id', method: 'PUT', path: '/update-by-id/:id', optional: '/:primaryKey', does: 'Change some fields of one row.', group: 'write', doc: 'update-by-id', sample: '/update-by-id/42', body: '{ "price": 3 }' },
        { id: 'update-many', name: 'Update many', method: 'PUT', path: '/update-many', does: 'Change every row that matches a find.', group: 'write', doc: 'update-many', sample: '/update-many', body: '{ "find": { "status": "OLD" }, "updateData": { "status": "ACTIVE" } }' },
        { id: 'replace-by-id', name: 'Replace by id', method: 'PUT', path: '/replace-by-id/:id', optional: '/:primaryKey', does: 'Put a whole new document in place of one.', group: 'write', mongoOnly: true, doc: 'replace-by-id', sample: '/replace-by-id/42', body: '{ "name": "Pen", "price": 3 }' },
        { id: 'array-operations', name: 'Array operations', method: 'PUT', path: '/array-operations', does: 'Push, pull, pop or set items of array fields.', group: 'write', mongoOnly: true, doc: 'array-operations', sample: '/array-operations', body: '{ "find": { "_id": 42 }, "operations": [{ "operation": "push", "path": "tags", "dataToPush": ["new"] }] }' },
        { id: 'remove-by-id', name: 'Remove by id', method: 'DELETE', path: '/:id', optional: '/:primaryKey', does: 'Delete one row, and get it back.', group: 'remove', doc: 'remove-by-id', sample: '/42' },
        { id: 'remove-by-query', name: 'Remove by query', method: 'POST', path: '/query/delete', does: 'Delete every row that matches a find.', group: 'remove', doc: 'remove-by-query', sample: '/query/delete', body: '{ "find": { "status": "OLD" } }' },
    ];

    readonly systemGroups: { name: string; icon: string; apis: SystemApi[] }[] = [
        {
            name: 'Security', icon: 'fa-shield-halved', apis: [
                { path: 'token', does: 'Get the token of an API user or a person.' },
                { path: 'encrypt-data', does: 'Encrypt a value with your secret.' },
                { path: 'decrypt-data', does: 'Decrypt what encrypt data made.' },
                { path: 'hash-data', does: 'Hash a value with HMAC SHA-256.' },
                { path: 'get-secret-by-name', does: 'Read keys of a secret.' },
            ],
        },
        {
            name: 'Redis and cache', icon: 'fa-bolt', apis: [
                { path: 'get-redis-key', does: 'Read your own keys from Redis.' },
                { path: 'set-redis-key', does: 'Store keys in Redis, with a TTL.' },
                { path: 'remove-redis-key', does: 'Delete your keys from Redis.' },
                { path: 'reset-redis-cache-db', does: 'Drop the cached answers of table APIs.' },
                { path: 'reset-redis-cache-custom-apis', does: 'Drop the cached answers of custom APIs.', doc: 'system-generated-reset-redis-cache-custom-api' },
                { path: 'reset-redis-cache-system-apis', does: 'Drop the cached answers of system APIs.', doc: 'system-generated-reset-redis-cache-system-api' },
            ],
        },
        {
            name: 'Databases', icon: 'fa-database', apis: [
                { path: 'get-table-meta', does: 'The columns and types of a table.' },
                { path: 'execute-plain-query', does: 'Run SQL or a MongoDB command.' },
                { path: 'create-indexes', does: 'Create indexes on a table.' },
                { path: 'drop-indexes', does: 'Drop indexes by name.' },
                { path: 'get-indexes', does: 'List the indexes of a table.' },
            ],
        },
        {
            name: 'Events', icon: 'fa-tower-broadcast', apis: [
                { path: 'emit-event', does: 'Run your events over HTTP.' },
                { path: 'emit-event-ws', does: 'Push a message to WebSocket clients.' },
            ],
        },
        {
            name: 'Validation', icon: 'fa-circle-check', apis: [
                { path: 'is-valid-data-for-table', does: 'Check data against the schema of a table. Nothing is saved.' },
                { path: 'is-valid-data-for-custom-api', does: 'Check a body against the schema of a custom API.', doc: 'system-generated-is-valid-data-for-custom-api' },
                { path: 'is-valid-connection-string', does: 'Test a connection string before you save it.' },
            ],
        },
        {
            name: 'Outside', icon: 'fa-globe', apis: [
                { path: 'call-external-api', does: 'Call any HTTP API from API Maker.', doc: 'system-generated-call-external-api' },
            ],
        },
    ];

    // What each part of a table URL means. The colours match the URL builder.
    readonly legend = [
        { kind: 'base', text: '/api', name: 'Prefix', means: 'Always there.' },
        { kind: 'family', text: '/schema or /gen', name: 'Family', means: 'Schema APIs check writes. Gen APIs do not.' },
        { kind: 'user', text: '/admin', name: 'User path', means: 'The API path of the account that owns the instance. It is admin for the first admin.' },
        { kind: 'instance', text: '/shop', name: 'Instance', means: 'A database server you connected. For a tenant : name::tenant.' },
        { kind: 'db', text: '/main', name: 'Database', means: 'A database on that server.' },
        { kind: 'table', text: '/products', name: 'Table', means: 'A table, or a MongoDB collection.' },
        { kind: 'op', text: '/count', name: 'Operation', means: 'What to do. Nothing after the table means get all.' },
    ];

    // ── URL builder ────────────────────────────────────────────
    readonly family = signal<'schema' | 'gen'>('schema');
    readonly opId = signal('count');
    private readonly opSelect = viewChild<ElementRef<HTMLSelectElement>>('opSelect');
    readonly parts = signal<Record<PartKey, string>>({
        host: 'https://api.example.com', userPath: 'admin', instance: 'shop', database: 'main', table: 'products',
    });
    readonly fields: { key: PartKey; label: string }[] = [
        { key: 'host', label: 'Your server' },
        { key: 'userPath', label: 'User path' },
        { key: 'instance', label: 'Instance' },
        { key: 'database', label: 'Database' },
        { key: 'table', label: 'Table' },
    ];

    readonly op = computed(() => this.operations.find(o => o.id === this.opId()) ?? this.operations[0]);

    readonly segments = computed(() => {
        const p = this.parts();
        const tail = this.op().sample;
        const segs = [
            { kind: 'host', text: clean(p.host, 'https://<host>').replace(/\/+$/, ''), label: 'server' },
            { kind: 'base', text: '/api', label: 'prefix' },
            { kind: 'family', text: '/' + this.family(), label: 'family' },
            { kind: 'user', text: '/' + clean(p.userPath, '<user-path>'), label: 'user path' },
            { kind: 'instance', text: '/' + clean(p.instance, '<instance>'), label: 'instance' },
            { kind: 'db', text: '/' + clean(p.database, '<database>'), label: 'database' },
            { kind: 'table', text: '/' + clean(p.table, '<table>'), label: 'table' },
        ];
        if (tail) {
            segs.push({ kind: tail.startsWith('?') ? 'query' : 'op', text: tail, label: tail.startsWith('?') ? 'query params' : 'operation' });
        }
        return segs;
    });

    readonly url = computed(() => this.segments().map(s => s.text).join(''));

    readonly curl = computed(() => {
        const op = this.op();
        const lines = [`curl ${op.method === 'GET' ? '' : `-X ${op.method} `}'${this.url()}' \\`, `  -H 'x-am-authorization: <token>'`];
        if (op.body) {
            lines[1] += ' \\';
            lines.push(`  -H 'content-type: application/json' \\`, `  -d '${op.body}'`);
        }
        return lines.join('\n');
    });

    readonly copied = signal<'' | 'url' | 'curl'>('');
    private copyTimer: ReturnType<typeof setTimeout> | undefined;

    // ── Operations table ───────────────────────────────────────
    readonly db = signal<'mongo' | 'sql'>('mongo');

    readonly opsByGroup = computed(() => {
        const sql = this.db() === 'sql';
        return this.groups.map(g => ({ ...g, ops: this.operations.filter(o => o.group === g.key && !(sql && o.mongoOnly)) }));
    });

    constructor() {
        inject(SeoService).set({
            title: 'API Routes – Every URL of API Maker',
            description: 'Every route of API Maker: 14 to 17 operations per table, custom APIs, 22 system APIs and WebSockets. Build a URL and its curl command for your table.',
            path: '/platform-tree',
            crumbs: [{ name: 'API Routes', path: '/platform-tree' }],
        });
        // A select rendered on the server has no value property, so [value] cannot be bound in the template.
        // afterRender runs only in the browser : it keeps the select on the chosen operation (tryOp sets it too).
        afterRender(() => {
            const select = this.opSelect()?.nativeElement;
            if (select && select.value !== this.opId()) select.value = this.opId();
        });
    }

    opDoc(op: Operation): string {
        return `${DOCS}/apis-all/schema-apis/auto-generated-schema-based-${op.doc}-api.html`;
    }

    sysDoc(api: SystemApi): string {
        return `${DOCS}/apis-all/system-apis/${api.doc ?? `system-generated-${api.path}-api`}.html`;
    }

    setPart(key: PartKey, event: Event): void {
        const value = (event.target as HTMLInputElement).value;
        this.parts.update(p => ({ ...p, [key]: value }));
    }

    setOp(event: Event): void {
        this.opId.set((event.target as HTMLSelectElement).value);
    }

    /** From a row of the table : show that operation in the builder. */
    tryOp(op: Operation): void {
        this.opId.set(op.id);
        this.jump('build');
    }

    jump(id: string, event?: Event): void {
        event?.preventDefault();
        this.document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    copy(what: 'url' | 'curl'): void {
        const text = what === 'url' ? this.url() : this.curl();
        const done = () => {
            this.copied.set(what);
            clearTimeout(this.copyTimer);
            this.copyTimer = setTimeout(() => this.copied.set(''), 1600);
        };
        const clipboard = this.document.defaultView?.navigator.clipboard;
        if (clipboard) {
            clipboard.writeText(text).then(done, () => this.copyByTextarea(text) && done());
        } else if (this.copyByTextarea(text)) {
            done();
        }
    }

    /** Where the clipboard API is refused (plain HTTP, an embedded browser) : the old way, as app.component.ts does. */
    private copyByTextarea(text: string): boolean {
        const ta = this.document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        this.document.body.appendChild(ta);
        ta.select();
        const ok = this.document.execCommand('copy');
        this.document.body.removeChild(ta);
        return ok;
    }
}

/** A part of the URL as typed, without slashes or spaces, or its placeholder when empty. */
function clean(value: string, placeholder: string): string {
    const v = value.trim();
    return v ? v.replace(/^\/+|\s+/g, '') : placeholder;
}
