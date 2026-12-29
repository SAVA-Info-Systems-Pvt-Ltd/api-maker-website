import type { WalkStep } from '../shared/walk/walk.types';
import { screen } from '../shared/walk/screens';
import { ENTERPRISE, MARKETPLACE_WORDS, PACKAGES } from '../shared/editions';
import type { TopicRow, TopicSection } from './topic-page.types';

/*
 * The way from a connection string to the first call, for one database : the parts the pages of /rest-api and the guides share.
 *
 * Nothing here is written from memory. Every call, answer and error message was given by the released open source API Maker 4.8.1,
 * asked about the same small shop in MariaDB 11.4, MySQL 8.4, PostgreSQL 17, MongoDB 8.0 and TiDB 8.5 (December 2026). SQL Server
 * 2025 and Oracle Free 26ai were asked through API Maker Enterprise 4.8.0. The pictures come from the same servers. api_maker_internal_work/seo_tools/screens has the data of the shop, takes the pictures
 * again, and runs every call of the tables below against a server (check-calls.mjs) : run it after a change.
 */

export interface WalkDatabase {
    // the name of its instance and of its pictures
    key: 'mariadb' | 'mysql' | 'postgres' | 'mongodb' | 'tidb' | 'sqlserver' | 'oracle';
    enterprise?: boolean;   // a database of API Maker Enterprise
    name: string;           // 'MariaDB'
    type?: string;          // the type to pick, when it has another name : TiDB is picked as MySQL
    secretKey: string;      // the line of the default secret
    line: string;           // its connection string there
    password: string;       // how to write a password with special characters
    database: string;       // as in the URL
    table: string;
    orders: string;
    price: string;          // the price of the first row, as the answer gives it
    apis: number;
}

const AS_IT_IS = 'Write the password as it is, even with @ or : in it. API Maker encodes it : do not do it yourself.';

export const WALKS: Record<WalkDatabase['key'], WalkDatabase> = {
    mariadb: {
        key: 'mariadb', name: 'MariaDB', secretKey: 'mariadb', line: 'mariadb://app:app-password@127.0.0.1:3306/inventory',
        password: AS_IT_IS,
        database: 'inventory', table: 'products', orders: 'orders', price: '"12.50"', apis: 14,
    },
    mysql: {
        key: 'mysql', name: 'MySQL', secretKey: 'mysql_8', line: 'mysql://app:app-password@127.0.0.1:3316/inventory',
        password: AS_IT_IS,
        database: 'inventory', table: 'products', orders: 'orders', price: '"12.50"', apis: 14,
    },
    postgres: {
        key: 'postgres', name: 'PostgreSQL', secretKey: 'postgresql', line: 'postgresql://app:app-password@127.0.0.1:5442/inventory',
        password: AS_IT_IS,
        database: 'inventory', table: 'public.products', orders: 'public.orders', price: '"12.50"', apis: 14,
    },
    mongodb: {
        key: 'mongodb', name: 'MongoDB', secretKey: 'mongodb', line: 'mongodb://app:app-password@127.0.0.1:27117/?authSource=admin',
        password: AS_IT_IS,
        database: 'shop', table: 'products', orders: 'orders', price: '12.5', apis: 17,
    },
    tidb: {
        key: 'tidb', name: 'TiDB', type: 'MySQL', secretKey: 'tidb', line: 'mysql://app:app-password@127.0.0.1:4000/inventory',
        password: AS_IT_IS,
        database: 'inventory', table: 'products', orders: 'orders', price: '"12.50"', apis: 14,
    },
    sqlserver: {
        key: 'sqlserver', name: 'SQL Server', enterprise: true, secretKey: 'sqlServer',
        line: 'Server=127.0.0.1,1433;Database=inventory;User Id=app;Password=…;TrustServerCertificate=True;',
        password: 'TrustServerCertificate=True is for the self-signed certificate of a new SQL Server. Leave it out when yours has a real one.',
        database: 'inventory', table: 'dbo.products', orders: 'dbo.orders', price: '12.5', apis: 14,
    },
    oracle: {
        key: 'oracle', name: 'Oracle', enterprise: true, secretKey: 'oracle', line: '127.0.0.1:1521/FREEPDB1',
        password: 'The connect string is host:port/service_name.',
        database: 'APP', table: 'PRODUCTS', orders: 'ORDERS', price: '12.5', apis: 14,
    },
};

// The names of columns as the database keeps them : Oracle, in capitals
const cased = (db: WalkDatabase, text: string) => (db.key === 'oracle' ? text.toUpperCase() : text);

export const genUrl = (db: WalkDatabase, table = db.table) => `/api/gen/admin/${db.key}/${db.database}/${table}`;
export const schemaUrl = (db: WalkDatabase, table = db.table) => `/api/schema/admin/${db.key}/${db.database}/${table}`;

const lines = (...text: string[]) => text.join('\n');
const collections = (db: WalkDatabase) => db.key === 'mongodb';

// ── The steps ───────────────────────────────────────────────────────────────────────────────────────────────────

// API Maker Enterprise, and for Oracle the client its server needs
export const enterpriseStep = (db: WalkDatabase): WalkStep => ({
    title: `Start ${ENTERPRISE.name}`,
    text: `${db.name} is one of the two databases which only ${ENTERPRISE.name} connects to. You get it on ${MARKETPLACE_WORDS}, and it runs on a server of your own. `
        + 'The data stays in your database.',
    ...(db.key === 'oracle' ? { tip: 'Install the Oracle Instant Client on that server too, and give its folder in the settings of API Maker. The first connection loads it.' } : {}),
    link: { label: `What ${ENTERPRISE.name} is`, path: ENTERPRISE.path },
});

export const startStep = (): WalkStep => ({
    title: 'Start API Maker',
    text: 'Launchpad, a desktop app for macOS, Windows and Linux, installs it and opens its admin panel. In a terminal, npm does the '
        + 'same with Node.js 18 or newer and Docker. API Maker keeps its own data in SQLite, so there is no database to set up for it.',
    code: [{
        title: 'The same from a terminal',
        file: 'terminal',
        code: lines(
            `npm install -g ${PACKAGES.engine}`,
            'mkdir my-backend && cd my-backend',
            'api-maker init --docker    # its settings, and a Redis in Docker',
            'api-maker                  # the admin panel : http://localhost:4626',
        ),
    }],
    link: { label: 'Every way to install it, and the first sign-in', path: '/api-maker-one-click-install-options' },
});

// A database from the Database Installer : what who has none does in place of secretStep and instanceStep
export const installerSteps = (): WalkStep[] => [
    {
        title: 'Take a database',
        where: ['Development', 'Instance API (DB API)', '+'],
        text: 'Have one? Pick its type and test its connection string. Have none? Press a name under "No database yet?", and API Maker installs it in Docker on the same machine.',
        screen: screen('installer-dialog', 'The dialog of API Maker which installs PostgreSQL in Docker with sample data and makes its instance', {
            engine: 'PostgreSQL, MySQL, MariaDB or MongoDB.',
            name: 'Its name : a part of every URL.',
            data: 'A shop of 6 tables and 166 rows to learn with. Turn it off for an empty database.',
            go: 'One click.',
        }),
        link: { label: 'Connect a database you already have', path: '/rest-api' },
    },
    {
        title: 'Wait for the last tick',
        text: 'It downloads the database, starts it with a password of its own, makes the instance and fills the tables. You can close the dialog : it goes on.',
        screen: screen('installer-ready', 'The six finished steps of the Database Installer of API Maker, and the line which says that the APIs work', {
            steps: 'Every step says what it did.',
            ready: 'The APIs of all six tables work from here on.',
        }),
    },
    {
        title: 'Ask for a product',
        where: ['Testing', 'API Testing'],
        text: 'Pick the table and press SEND. Here the call also asks for the category of the product, and gets it inside.',
        screen: screen('installer-call', 'A product of the sample shop with its category inside, answered in API Testing', {
            table: 'shop, app_db, public.products.',
            deep: 'deep : bring the row category_id points to.',
            answer: 'One product, and its category in place of the number 5.',
        }),
    },
];

export const INSTANT_FILM = screen('instant-film', 'Moving picture : one button installs PostgreSQL with sample data, its tables show their APIs, and a product comes back with its category inside', {},
    'From an empty account to the first answer, in one go. Waiting times are shortened.');

export const secretStep = (db: WalkDatabase): WalkStep => ({
    title: db.key === 'oracle' ? 'Fill in the secret' : 'Write two lines in the secret',
    where: ['Security', 'Secret Management', 'Default'],
    text: db.key === 'tidb'
        ? 'A new account has a line for each kind of database. Add one for TiDB, and give the API user default a password. Then press Update Secret.'
        : `A new account already has a line for each database. Put your own connection string in the one of ${db.name}, and give the API user default a password. Then press Update Secret.`,
    screen: screen(`${db.key}-secret`, `The default secret of API Maker with the password of the API user default and a ${db.name} connection string`, {
        pass: 'The password of the API user default. Your app asks for a token with it.',
        line: db.key === 'oracle' ? 'Your Oracle : the connect string, the user and the password are three lines.' : `Your ${db.name} : user, password, host, port${db.key === 'mongodb' ? '' : ' and database'}.`,
    }),
    tip: `The secret stays encrypted on your server and never goes to Git. ${db.password}`,
});

// The connections a new server of each one takes (max_connections) : measured on the servers of this work
const LIMIT: Partial<Record<WalkDatabase['key'], number>> = { mariadb: 151, mysql: 151, postgres: 100 };

export const instanceStep = (db: WalkDatabase): WalkStep => ({
    title: 'Add the database, and test it',
    where: ['Development', 'Instance API (DB API)', '+'],
    text: `An instance is one database server. Its name becomes a part of every URL, so keep it short. Test Instance connects at once, and an instance which can not reach its database is not saved.`,
    screen: screen(`${db.key}-instance`, `The Add Instance dialog of API Maker with ${db.type ?? db.name} picked and the connection tested`, {
        type: db.type ? `Pick ${db.type} : ${db.name} speaks its protocol.` : `Pick ${db.name}.`,
        name: 'Name it.',
        key: 'Pick the line of the secret. The string itself never shows here.',
        ...(db.key === 'oracle' ? { login: 'The lines of the user and of the password.', priv: 'The privilege it connects with. This user has SYSDBA.' } : {}),
        test: 'Press Test Instance.',
        ok: 'Connected : save it.',
    }),
    ...(LIMIT[db.key] ? { tip: `Many callers? Set Max Pool Connections under the limit of ${db.name}, which is ${LIMIT[db.key]} connections unless you change it : 50 is a good start. Calls then wait a moment for a free connection, in place of failing.` } : {}),
});

export const apisStep = (db: WalkDatabase): WalkStep => ({
    title: 'The APIs are there',
    where: ['Development', 'Instance API (DB API)'],
    text: `Pick the instance, the database and a ${collections(db) ? 'collection' : 'table'} : its APIs show beside it. Nothing was built or deployed, and nothing was written into your ${db.name}.`,
    screen: screen(`${db.key}-apis`, `The ${db.apis} REST APIs of the products ${collections(db) ? 'collection' : 'table'} in the admin panel of API Maker`, {
        count: `${db.apis} APIs for this ${collections(db) ? 'collection' : 'table'}.`,
        access: 'AM-User : each one needs the token of an API user. Nothing is open to the internet by itself.',
    }),
});

export const tryStep = (db: WalkDatabase): WalkStep => ({
    title: 'Try one before you write code',
    where: ['Testing', 'API Testing'],
    text: 'Pick the table, fill in what you want and press SEND. API Testing signs the call for you. Its code button gives the same request in 21 languages.',
    screen: screen(`${db.key}-call`, `A filter on the price of ${db.name} products in API Testing, and the rows it answered`, {
        table: 'Instance, database and table.',
        find: 'Only products under 50. The filter is written the same way for every database.',
        answer: 'The rows, as JSON.',
    }),
});

const row = (db: WalkDatabase, id: number, name: string, price: string) => {
    const number = +price;
    return collections(db) ? `{ "name": "${name}", "price": ${number} }`
        : `{ "${cased(db, 'id')}": ${id}, "${cased(db, 'name')}": "${name}", "${cased(db, 'price')}": ${db.enterprise ? number : `"${price}"`} }`;
};
const answerRows = (db: WalkDatabase) => [row(db, 14, 'Plant Pot', '12.50'), row(db, 3, 'String Lights', '19.50')];
const fields = (db: WalkDatabase) => cased(db, collections(db) ? 'name,price' : 'id,name,price');

export const appStep = (db: WalkDatabase): WalkStep => ({
    title: 'Call it from your app',
    text: 'Two requests : one for a token, one for the rows. The token is good for three days unless you change that, so keep it and send it with each call.',
    code: [
        {
            title: 'With curl',
            file: 'terminal',
            code: lines(
                db.enterprise ? 'AM=https://api.example.com    # the address of your server' : 'AM=http://127.0.0.1:38246    # 48246 when npm started it',
                '',
                'TOKEN=$(curl -s -X POST "$AM/api/system-api/admin/token" \\',
                '  -H "Content-Type: application/json" \\',
                '  -d \'{ "u": "default", "p": "Choose_A_Password_1" }\' | jq -r .data.token)',
                '',
                `curl -s -G "$AM${genUrl(db)}" \\`,
                '  -H "x-am-authorization: $TOKEN" \\',
                `  --data-urlencode 'find={"${cased(db, 'price')}":{"$lt":50}}' \\`,
                `  -d "select=${fields(db)}" -d "sort=${cased(db, 'price')}" -d "limit=2"`,
            ),
        },
        {
            title: 'What it answers',
            file: 'answer.json',
            code: lines('{', '    "success": true,', '    "statusCode": 200,', '    "data": [', ...answerRows(db).map((row, i, all) => `        ${row}${i < all.length - 1 ? ',' : ''}`), '    ]', '}'),
            ...(collections(db) || db.enterprise ? {} : { note: `A ${db.key === 'postgres' ? 'NUMERIC' : 'DECIMAL'} comes as text, so no digit of a price is lost on the way.` }),
        },
        {
            title: 'In JavaScript',
            file: 'products.js',
            code: lines(
                'const query = new URLSearchParams({',
                `    find: JSON.stringify({ ${cased(db, 'price')}: { $lt: 50 } }),`,
                `    select: '${fields(db)}',`,
                `    sort: '${cased(db, 'price')}',`,
                "    limit: '2',",
                '});',
                `const res = await fetch(\`\${AM}${genUrl(db)}?\${query}\`, {`,
                "    headers: { 'x-am-authorization': token },",
                '});',
                'const { data } = await res.json();',
            ),
        },
    ],
});

export const connectSteps = (db: WalkDatabase): WalkStep[] => [db.enterprise ? enterpriseStep(db) : startStep(), secretStep(db), instanceStep(db), apisStep(db), tryStep(db), appStep(db)];

export const film = (db: WalkDatabase) => screen(`${db.key}-film`,
    `Moving picture : a ${db.name} instance is added and tested, its tables show their APIs, and a filter on products answers two rows`, {},
    `The whole way in ${db.name} : add the instance, test it, open a table, call it. Recorded on ${db.enterprise ? ENTERPRISE.name : 'API Maker 4.8.1'}.`);

// The table of the customers, as the database names it
const linked = (db: WalkDatabase) => ({ postgres: 'public.customers', sqlserver: 'dbo.customers', oracle: 'CUSTOMERS' } as Partial<Record<WalkDatabase['key'], string>>)[db.key] ?? 'customers';

// ── What a schema adds ──────────────────────────────────────────────────────────────────────────────────────────

export const schemaSteps = (db: WalkDatabase): WalkStep[] => [
    {
        title: 'Save the schema API Maker wrote',
        where: ['Development', 'Instance API (DB API)', 'Add/Edit Schema'],
        text: collections(db)
            ? 'Pick a collection and press its schema button : the schema is already written, from the documents. It even found that customer_id points to customers. Read it, then save it. Save the one of customers too : a link is followed when both have a schema.'
            : `Pick a table and press its schema button : the schema is already written, from the columns of ${db.name}. A foreign key became a link to its table. Read it, then save it. Save the one of ${linked(db)} too : a link is followed when both tables have a schema.`,
        screen: screen(`${db.key}-schema`, `The schema API Maker wrote from the orders ${collections(db) ? 'collection' : 'table'} of ${db.name}`, {
            link: `${cased(db, 'customer_id')} points to ${linked(db)}.`,
            save: 'Save it. The same APIs now also answer under /api/schema.',
        }),
    },
    {
        title: 'Bring the order and its customer in one call',
        where: ['Testing', 'API Testing'],
        text: 'Name the field in deep, and API Maker puts the row it points to in its place. No second request, and no JOIN to write. It goes on as deep as your links do.',
        screen: screen(`${db.key}-deep`, `An order of ${db.name} with its customer inside, from one call with the deep parameter`, {
            deep: `deep : follow ${cased(db, 'customer_id')}.`,
            row: 'The customer, inside the order.',
        }),
        link: { label: 'More on deep populate', path: '/deep-populate' },
    },
    {
        title: `Bad values never reach ${db.name}`,
        text: 'A write under /api/schema is checked first, and the answer names every problem at once, so your form can show each one beside its field.',
        code: [
            {
                title: 'A product with a price which is no number',
                file: 'request.http',
                code: lines(`POST ${schemaUrl(db)}/save-single-or-multiple`, 'x-am-authorization: <token>', '', cased(db, '{ "sku": "XX-1", "price": ') + '"abc" }'),
            },
            {
                title: 'Refused, and nothing was saved',
                file: 'answer.json',
                code: lines(
                    '{',
                    '    "success": false,',
                    '    "statusCode": 400,',
                    '    "errors": [',
                    `        { "type": "invalidValue", "field": "${cased(db, 'price')}", "message": "'abc' is not a valid number for key '${cased(db, 'price')}'." },`,
                    `        { "type": "required", "field": "${cased(db, 'name')}", "message": "Please provide valid '${cased(db, 'name')}' field with type 'string'." }`,
                    '    ]',
                    '}',
                ),
                note: 'Shortened : it also named the other required fields.',
            },
        ],
        link: { label: 'Everything a schema can check', path: '/schema-validation' },
    },
];

// ── The calls beside the SQL one knows ──────────────────────────────────────────────────────────────────────────

// What an SQL dialect says in its own way
interface CallWords {
    like: [string, string];         // a search in a text : the SQL, and the filter
    bool: [string, string];         // "no" : in SQL, and in the body of a call
    first?: (columns: string, table: string, rest: string) => string;   // the first ten rows
    next?: string;                  // the next five
    pages?: string;                 // what a call for them needs too : SQL Server pages only a sorted list
    named?: (name: string) => string;       // the names of columns and tables, as the database keeps them
    schema?: string;                // written before a table : 'dbo.'
}

// The calls of an SQL table : the path after the URL of the table, then the body. The id is given with its column, because a table
// without a schema has no key API Maker could know.
const sqlRows = (words: CallWords): TopicRow[] => {
    const n = words.named ?? (name => name);
    const t = (name: string) => (words.schema ?? '') + n(name);
    const first = words.first ?? ((columns, table, rest) => `SELECT ${columns} FROM ${table}\n${rest} LIMIT 10`);
    const [id, name, slug, price, stock, active, status, total] = ['id', 'name', 'slug', 'price', 'stock', 'active', 'status', 'total'].map(n);
    return [
        { label: 'Filter, sort, take a page', values: [first(`${id}, ${name}, ${price}`, t('products'), `WHERE ${price} < 50 ORDER BY ${price}`), `GET ?find={"${price}":{"$lt":50}}&select=${id},${name},${price}&sort=${price}&limit=10`] },
        { label: 'Search in a text', values: [`WHERE ${words.like[0]}`, `GET ?find=${words.like[1]}`] },
        { label: 'The next page, and how many there are', values: [words.next ?? 'LIMIT 5 OFFSET 5\nand SELECT COUNT(*)', `GET ?${words.pages ?? ''}skip=5&limit=5&getTotalCount=true`] },
        { label: 'A long filter, in the body', values: [`WHERE ${stock} = 0 OR ${price} > 400`, `POST /query\n{"find":{"$or":[{"${stock}":0},{"${price}":{"$gt":400}}]}}`] },
        { label: 'One row by its id', values: [`WHERE ${id} = 1`, `GET /get-by-id/1/${id}`] },
        { label: 'Add one row, or many', values: [`INSERT INTO ${t('categories')} (${name}, ${slug})\nVALUES (…), (…)`, `POST /save-single-or-multiple\n[{"${name}":"Bath","${slug}":"bath"},{"${name}":"Kids","${slug}":"kids"}]`] },
        { label: 'Add a row with the rows under it', values: [`INSERT INTO ${t('orders')} …\nINSERT INTO ${t('order_items')} …`, 'POST /master-save'] },
        { label: 'Change one row', values: [`UPDATE ${t('products')} SET ${price} = 42 WHERE ${id} = 1`, `PUT /update-by-id/1/${id}\n{"${price}":42}`] },
        { label: 'Change many rows', values: [`UPDATE ${t('products')} SET ${active} = ${words.bool[0]}\nWHERE ${stock} = 0`, `PUT /update-many\n{"find":{"${stock}":0},"updateData":{"${active}":${words.bool[1]}}}`] },
        { label: 'Remove one row', values: [`DELETE FROM ${t('products')} WHERE ${id} = 18`, `DELETE /18/${id}`] },
        { label: 'Remove many rows', values: [`DELETE FROM ${t('products')} WHERE ${stock} = 0`, `POST /query/delete\n{"find":{"${stock}":0}}`] },
        { label: 'Count', values: [`SELECT COUNT(*) FROM ${t('products')} WHERE ${stock} > 0`, `POST /count\n{"find":{"${stock}":{"$gt":0}}}`] },
        { label: 'Different values', values: [`SELECT DISTINCT ${status} FROM ${t('orders')}`, `GET /distinct/${status}`] },
        { label: 'Different values, with a filter', values: [`SELECT DISTINCT ${status} FROM ${t('orders')}\nWHERE ${total} > 100`, `POST /distinct/${status}\n{"find":{"${total}":{"$gt":100}}}`] },
        { label: 'A very large answer', values: ['The same SELECT, read row by row', 'GET /stream, or POST /query-stream'] },
    ];
};

const MONGO_ROWS: TopicRow[] = [
    { label: 'Filter, sort, take a page', values: ['db.products.find({ price: { $lt: 50 } })\n  .sort({ price: 1 }).limit(10)', 'GET ?find={"price":{"$lt":50}}&sort=price&limit=10'] },
    { label: 'A value inside a list', values: ['db.products.find({ tags: "steel" })', 'GET ?find={"tags":"steel"}&select=name,tags'] },
    { label: 'The next page, and how many there are', values: ['.skip(5).limit(5)\nand countDocuments()', 'GET ?skip=5&limit=5&getTotalCount=true'] },
    { label: 'A long filter, in the body', values: ['db.products.find({ $or: [ … ] })', 'POST /query\n{"find":{"$or":[{"stock":0},{"price":{"$gt":400}}]}}'] },
    { label: 'One document', values: ['findOne({ _id: ObjectId("…") })', 'GET /get-by-id/<_id>'] },
    { label: 'Add one document, or many', values: ['insertOne({ … }), insertMany([ … ])', 'POST /save-single-or-multiple\n[{"name":"Bath","slug":"bath"},{"name":"Kids","slug":"kids"}]'] },
    { label: 'Add a document and those it points to', values: ['Several inserts', 'POST /master-save'] },
    { label: 'Change some fields', values: ['updateOne({ _id }, { $set: { price: 42 } })', 'PUT /update-by-id/<_id>\n{"price":42}'] },
    { label: 'Change many documents', values: ['updateMany({ stock: 0 },\n  { $set: { active: false } })', 'PUT /update-many\n{"find":{"stock":0},"updateData":{"active":false}}'] },
    { label: 'Add to a list, take from it', values: ['updateMany({ sku: "LT-1002" },\n  { $push: { tags: "sale" } })', 'PUT /array-operations\n{"find":{"sku":"LT-1002"},"operations":[{"operation":"push","path":"tags","dataToPush":["sale"]}]}'] },
    { label: 'Replace a whole document', values: ['replaceOne({ _id }, { … })', 'PUT /replace-by-id/<_id>'] },
    { label: 'Remove one, remove many', values: ['deleteOne({ _id }), deleteMany({ stock: 0 })', 'DELETE /<_id>\nPOST /query/delete {"find":{"stock":0}}'] },
    { label: 'An aggregation', values: ['db.orders.aggregate([\n  { $group: { _id: "$status", n: { $sum: 1 } } } ])', 'POST /aggregate\n[{"$group":{"_id":"$status","n":{"$sum":1}}}]'] },
    { label: 'Count', values: ['countDocuments({ stock: { $gt: 0 } })', 'POST /count\n{"find":{"stock":{"$gt":0}}}'] },
    { label: 'Different values', values: ['db.orders.distinct("status")', 'GET /distinct/status'] },
    { label: 'Different values, with a filter', values: ['db.orders.distinct("status", { total: { $gt: 100 } })', 'POST /distinct/status\n{"find":{"total":{"$gt":100}}}'] },
    { label: 'A very large answer', values: ['A cursor', 'GET /stream, or POST /query-stream'] },
];

const LIKE: CallWords['like'] = ["name LIKE '%lamp%'", '{"name":{"$like":"%lamp%"}}'];
const LIKE_BY_CASE: CallWords['like'] = ["name LIKE '%Lamp%'", '{"name":{"$like":"%Lamp%"}}'];     // TiDB : its default collation keeps the case apart
const ANY_CASE: CallWords['like'] = ["name ILIKE '%lamp%'", '{"name":{"$regex":"lamp","$options":"i"}}'];
const BOOLEAN: CallWords['bool'] = ['false', 'false'];
const TINYINT: CallWords['bool'] = ['0', '0'];

const CALLS: Record<WalkDatabase['key'], TopicRow[]> = {
    mariadb: sqlRows({ like: LIKE, bool: TINYINT }),
    mysql: sqlRows({ like: LIKE, bool: TINYINT }),
    postgres: sqlRows({ like: ANY_CASE, bool: BOOLEAN }),
    mongodb: MONGO_ROWS,
    tidb: sqlRows({ like: LIKE_BY_CASE, bool: TINYINT }),
    sqlserver: sqlRows({
        like: LIKE, bool: ['0', 'false'], schema: 'dbo.',
        first: (columns, table, rest) => `SELECT TOP 10 ${columns} FROM ${table}\n${rest}`,
        next: 'ORDER BY id OFFSET 5 ROWS FETCH NEXT 5 ROWS ONLY\nand SELECT COUNT(*)', pages: 'sort=id&',
    }),
    oracle: sqlRows({
        like: ["NAME LIKE '%Lamp%'", '{"NAME":{"$like":"%Lamp%"}}'], bool: TINYINT, named: name => name.toUpperCase(),
        first: (columns, table, rest) => `SELECT ${columns} FROM ${table}\n${rest}\nFETCH FIRST 10 ROWS ONLY`,
        next: 'OFFSET 5 ROWS FETCH NEXT 5 ROWS ONLY\nand SELECT COUNT(*)',
    }),
};

export const callsSection = (db: WalkDatabase): TopicSection => ({
    kind: 'table',
    id: 'calls',
    nav: { label: collections(db) ? 'mongosh to REST' : 'SQL to REST', icon: 'fa-right-left' },
    title: collections(db) ? 'What you know in mongosh,' : 'What you know in SQL,',
    accent: 'as a call',
    intro: `Each path comes after the URL of the ${collections(db) ? 'collection' : 'table'}, for example ${genUrl(db)}.`,
    rowTitle: 'To',
    columns: [collections(db) ? 'In mongosh' : 'In SQL', 'REST call'],
    code: [0, 1],
    rows: CALLS[db.key],
    note: collections(db)
        ? 'The filters are those of MongoDB. In a real URL, encode the find parameter : --data-urlencode in curl, URLSearchParams in JavaScript.'
        : 'The id is followed by its column. Once the table has a schema, API Maker knows its key : /api/schema/…/get-by-id/1 is enough. In a real URL, encode the find '
            + 'parameter : --data-urlencode in curl, URLSearchParams in JavaScript.',
});

// ── Before real users ───────────────────────────────────────────────────────────────────────────────────────────

const OWN_USER: Record<WalkDatabase['key'], { file: string; code: string; note?: string }> = {
    mariadb: {
        file: 'app-user.sql',
        code: lines("CREATE USER 'app'@'%' IDENTIFIED BY '<a long password>';", "GRANT SELECT, INSERT, UPDATE, DELETE ON inventory.* TO 'app'@'%';"),
        note: "In place of % write the address of API Maker, so that the user works from nowhere else. An API which only reads needs SELECT alone.",
    },
    mysql: {
        file: 'app-user.sql',
        code: lines("CREATE USER 'app'@'%' IDENTIFIED BY '<a long password>';", "GRANT SELECT, INSERT, UPDATE, DELETE ON inventory.* TO 'app'@'%';"),
        note: "In place of % write the address of API Maker, so that the user works from nowhere else. An API which only reads needs SELECT alone.",
    },
    tidb: {
        file: 'app-user.sql',
        code: lines("CREATE USER 'app'@'%' IDENTIFIED BY '<a long password>';", "GRANT SELECT, INSERT, UPDATE, DELETE ON inventory.* TO 'app'@'%';"),
        note: 'The same statements as in MySQL. A new TiDB of your own has the user root with no password : give it one.',
    },
    postgres: {
        file: 'app-user.sql',
        code: lines(
            "CREATE ROLE app LOGIN PASSWORD '<a long password>';",
            'GRANT USAGE ON SCHEMA public TO app;',
            'GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app;',
            'GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO app;',
        ),
        note: 'ALL TABLES means the tables of today. After a new table, grant again, or set ALTER DEFAULT PRIVILEGES once.',
    },
    mongodb: {
        file: 'mongosh',
        code: lines(
            'use admin',
            'db.createUser({',
            '    user: "shop_api",',
            '    pwd: passwordPrompt(),',
            '    roles: [{ role: "readWrite", db: "shop" }]',
            '})',
        ),
        note: 'This user reads and writes the database shop, and nothing else. In Atlas, make it under Database Access.',
    },
    sqlserver: {
        file: 'app-user.sql',
        code: lines(
            "CREATE LOGIN app WITH PASSWORD = '<a long password>';",
            'USE inventory;',
            'CREATE USER app FOR LOGIN app;',
            'ALTER ROLE db_datareader ADD MEMBER app;',
            'ALTER ROLE db_datawriter ADD MEMBER app;',
        ),
        note: 'SQL Server refuses a password which holds the name of the login. An API which only reads needs db_datareader alone. A stored procedure needs GRANT EXECUTE.',
    },
    oracle: {
        file: 'app-user.sql',
        code: lines('CREATE USER api_maker IDENTIFIED BY "<a long password>";', 'GRANT CREATE SESSION TO api_maker;', 'GRANT SYSDBA TO api_maker;'),
        note: 'Run it as SYS, in the pluggable database of your tables.',
    },
};

const four = (db: WalkDatabase) => (collections(db) ? '"_id": "…", "name": "Desk Lamp", "category_id": "…", "price": 39.9'
    : cased(db, '"id": 1, "name": ') + '"Desk Lamp"' + cased(db, `, "category_id": 1, "price": ${db.enterprise ? '39.9' : '"39.90"'}`));

export const lockSteps = (db: WalkDatabase): WalkStep[] => [
    {
        title: `Give API Maker ${db.key === 'oracle' ? 'an' : 'a'} ${db.name} user of its own`,
        text: db.key === 'oracle'
            ? 'An Oracle instance connects with a privilege, SYSDBA as a rule, and that one sees every schema. So give it a user nobody else uses, keep port 1521 private, and let the groups of the next step decide what each app may reach.'
            : `Not the administrator. Whatever goes wrong later, the API can then never do more in ${db.name} than this user may.`,
        code: [{ title: `A user for one database`, file: OWN_USER[db.key].file, lang: collections(db) ? 'ts' : 'text', code: OWN_USER[db.key].code, note: OWN_USER[db.key].note }],
    },
    {
        title: 'Open only what the app needs',
        where: ['Security', 'API Group Permissions'],
        text: 'The group of a new account allows everything : fine to learn, wrong for real users. Make a group for each app and tick its APIs and fields. Then make an API user with that group and its own password.',
        screen: screen(`${db.key}-group`, `A group of API Maker which may read four fields of the ${db.name} products and nothing else`, {
            apis: 'This app may read products, all or one. It may write nothing.',
            fields: `R : the fields it may read. Four of them, ${cased(db, 'stock')} is not one.`,
        }),
        code: [
            {
                title: 'What this app gets, and what it does not',
                file: 'http',
                code: lines(
                    `GET ${schemaUrl(db)}?limit=1`,
                    `200  { ${four(db)} }`,
                    '',
                    ...(db.enterprise ? [] : [
                        `GET ${schemaUrl(db)}?find={"stock":0}`,
                        '403  This request filters, sorts or groups by a column your groups do not let you read.',
                        '',
                    ]),
                    `DELETE ${schemaUrl(db)}/${collections(db) ? '<_id>' : '1'}`,
                    "403  User 'Shop app' with username 'shop_app' is not having access to this API …",
                ),
            },
        ],
        tip: 'Fields are kept on the schema APIs. The APIs under /api/gen follow no schema and give every field, so leave them unticked for an app like this one.',
    },
    {
        title: 'Keep each person to their own rows',
        where: ['Development', 'Instance API (DB API)', 'Collection Settings'],
        text: 'When people sign in to your app, tell the table whose the rows are. Every read then finds only the rows of the person who asks, whatever filter they send.',
        screen: screen('row-owner', 'The settings of an orders table in API Maker, with rowAccess owner and the column which holds the customer', {
            auth: 'The login of your people : each call says who asks.',
            row: 'The rows belong to the person in customer_id.',
        }),
        code: [
            {
                title: 'The same call, three callers',
                file: 'http',
                code: lines(
                    'GET /api/schema/admin/shop/app_db/public.orders?select=id,customer_id',
                    '',
                    'x-am-user-authorization: <token of Aarav>',
                    '200  4 orders, all with "customer_id": 1',
                    '',
                    'x-am-user-authorization: <token of Maya>',
                    '200  3 orders, all with "customer_id": 2',
                    '',
                    'nobody signed in',
                    "401  Please provide 'x-am-user-authorization' token in request headers.",
                ),
                note: 'When Aarav asks for an order of Maya, by a filter or by its id, no row comes back. Each call also carries x-am-authorization, the token of the app.',
            },
        ],
        link: { label: 'All nine things to lock', path: '/guides/how-to-secure-a-postgresql-api' },
    },
];

// ── What goes wrong, in the words of the server ─────────────────────────────────────────────────────────────────

const TOO_MANY = 'More connections than the database takes. Lower Max Pool Connections of the instance to 50 : API Maker then shares those between all callers.';
const CLOSED: TopicRow = { label: 'connect ECONNREFUSED 127.0.0.1:3399', values: ['Nothing listens at that address. Check the port, and that the database listens on the network. When API Maker itself runs in a container, 127.0.0.1 is that container, not your computer.'] };
const NO_HOST: TopicRow = { label: 'getaddrinfo ENOTFOUND db.example.com', values: ['The server of API Maker does not know this host name. Check it from there, not from your own computer.'] };

const MYSQL_FAMILY: TopicRow[] = [
    { label: "Access denied for user 'app'@'10.0.0.2' (using password: YES)", values: ["A wrong password, or a user which may not connect from the address after the @. CREATE USER 'app'@'10.0.0.2', or 'app'@'%'."] },
    { label: "Access denied for user 'app'@'%' to database 'nothing'", values: ['The database at the end of the string does not exist, or this user has no rights in it. GRANT them.'] },
    { ...CLOSED },
    NO_HOST,
    { label: 'Invalid URL', values: ['The string does not start with mariadb:// or mysql://.'] },
    { label: "SELECT command denied to user 'app'@'…' for table …", values: ['It connects, but the user has no rights in the database of this URL.'] },
    { label: 'Too many connections', values: [TOO_MANY] },
];
const ERRORS: Record<WalkDatabase['key'], TopicRow[]> = {
    mariadb: MYSQL_FAMILY,
    mysql: MYSQL_FAMILY,
    tidb: MYSQL_FAMILY.filter(row => row.label !== 'Too many connections'),    // it takes any number unless you set max_connections
    postgres: [
        { label: 'password authentication failed for user "app"', values: ['A wrong password, or one you percent-encoded. Write it in the string as it is, even with @ or : in it.'] },
        { label: 'database "nothing" does not exist', values: ['The name at the end of the string. Without a name there, PostgreSQL looks for a database named as the user.'] },
        { label: 'The server does not support SSL connections', values: ['The string says sslmode=require and this PostgreSQL has no TLS. Take it out on a private network, or turn TLS on.'] },
        { label: 'connect ECONNREFUSED 127.0.0.1:5499', values: CLOSED.values },
        NO_HOST,
        { label: 'permission denied for table …', values: ['It connects, but the role may not read this table. A table made after the GRANT needs one of its own.'] },
        { label: 'sorry, too many clients already', values: [TOO_MANY] },
    ],
    mongodb: [
        { label: 'Authentication failed.', values: ['A wrong password, one you percent-encoded, or a user kept in another database than the string says. Most users are kept in admin : add ?authSource=admin.'] },
        { label: 'Connection timeout. Unable to connect to database.', values: ['The host or the port is wrong, or a firewall is between. In Atlas, add the address of your API Maker server to the IP access list.'] },
    ],
    sqlserver: [
        { label: "Login failed for user 'app'.", values: ['A wrong password, or a login which does not exist. Windows sign-in is not used : make a SQL Server login, and let the server take both kinds (mixed mode).'] },
        { label: 'Cannot open database "nothing" requested by the login.', values: ['The name after Database= is wrong, or the login has no user in it : CREATE USER … FOR LOGIN ….'] },
        { label: "Error forming TLS connection: the server's certificate was rejected …", values: ['The server shows a certificate nobody signed, as a new SQL Server does. Add TrustServerCertificate=True, or give the server a real certificate.'] },
        { label: 'Failed to connect to 127.0.0.1:1499 - Could not connect', values: ['Nothing listens there. Check the port, and that TCP/IP is turned on in SQL Server Configuration Manager. When API Maker itself runs in a container, 127.0.0.1 is that container.'] },
        { label: 'getaddrinfo ENOTFOUND db.example.com', values: NO_HOST.values },
        { label: 'The "config.server" property is required', values: ['The string is a URL. SQL Server takes pairs : Server=…;Database=…;User Id=…;Password=….'] },
    ],
    oracle: [
        { label: 'ORA-01017: invalid credential or not authorized; logon denied', values: ['A wrong password, or a user without the privilege picked in the instance. GRANT SYSDBA to it, as SYS.'] },
        { label: 'ORA-12514: … Service NOTHING is not registered with the listener', values: ['The name after the / is no service of this database. lsnrctl services lists them.'] },
        { label: 'ORA-12541: Cannot connect. No listener at host 127.0.0.1 port 1599.', values: ['Nothing listens there. Check the port, and that the listener runs. When API Maker itself runs in a container, 127.0.0.1 is that container.'] },
        { label: 'ORA-12262: … Could not resolve hostname db.example.com', values: NO_HOST.values },
        { label: 'ORA-00904: "price": invalid identifier', values: ['Oracle keeps names in capitals, unless they were made in quotes. Write PRICE in find, select and sort.'] },
    ],
};

const NEEDS_BOTH = (db: WalkDatabase): TopicRow => ({ label: `400 Unable to find schema for '${db.key}' ➞ '${db.database}' ➞ '${linked(db)}'.`, values: ['deep follows a link into a table which has no schema yet. Save one for it too.'] });

// The refusals of API Maker itself : the same for every database
const REFUSALS = (db: WalkDatabase): TopicRow[] => [
    { label: 'The token call answers "data": null', values: ['The user or its password is wrong. API Maker does not say which one, so a stranger learns nothing. On a new account the password of default is empty until you write one.'] },
    { label: "401 Authorization header 'x-am-authorization' is not valid.", values: ['The token is missing, cut or too old. Ask for a new one.'] },
    { label: "403 User '…' is not having access to this API", values: ['The token is good, but no group of this API user opens that API.'] },
    ...(collections(db) ? [] : [{ label: `400 Unable to find the primary key of '${db.table}'.`, values: [`The table has no schema yet. Name the column after the id, /get-by-id/1/${cased(db, 'id')}, or save a schema.`] }]),
    NEEDS_BOTH(db),
];

export const troubleSection = (db: WalkDatabase): TopicSection => ({
    kind: 'table',
    id: 'errors',
    nav: { label: 'When it fails', icon: 'fa-triangle-exclamation' },
    title: 'When it does',
    accent: 'not work',
    intro: 'The words of the server, and what to do. The first ones come from Test Instance, the last ones from a call.',
    rowTitle: 'What you see',
    columns: ['What to do'],
    said: true,
    rows: [...ERRORS[db.key], ...REFUSALS(db)],
});

// ── The sections of a database page ─────────────────────────────────────────────────────────────────────────────

export const connectSection = (db: WalkDatabase): TopicSection => ({
    kind: 'walk',
    id: 'steps',
    nav: { label: 'Step by step', icon: 'fa-list-ol' },
    title: 'From your database',
    accent: 'to the first call',
    intro: `Six steps, a few minutes. Every screen and every answer below comes from ${db.enterprise ? ENTERPRISE.name : 'API Maker 4.8.1'} and a small shop in ${db.name}.`,
    film: film(db),
    steps: connectSteps(db),
});

export const schemaSection = (db: WalkDatabase): TopicSection => ({
    kind: 'walk',
    id: 'schema',
    nav: { label: 'Related rows, rules', icon: 'fa-diagram-project' },
    title: 'Related rows and rules,',
    accent: 'with a schema',
    intro: 'A schema is optional. It tells API Maker what the columns mean, and three things get better at once.',
    steps: schemaSteps(db),
});

export const lockSection = (db: WalkDatabase): TopicSection => ({
    kind: 'walk',
    id: 'lock',
    nav: { label: 'Before real users', icon: 'fa-lock' },
    title: 'Before',
    accent: 'real users',
    intro: 'The steps above are for learning. Do these three before anyone else gets the address.',
    steps: lockSteps(db),
});
