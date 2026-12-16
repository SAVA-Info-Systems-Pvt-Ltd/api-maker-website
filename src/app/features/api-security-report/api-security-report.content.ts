import { API_SECURITY_REPORT } from '../feature-diagram/scenes/api-security-report.scene';
import { FeatureInfo } from '../feature-page/feature-page.types';
import { V_SECURITY_CODE_SCAN } from '../../videos/data/videos/security-code-scan';
import { V_SECURITY_REPORT } from '../../videos/data/videos/security-report';

export const API_SECURITY_REPORT_PAGE: FeatureInfo = {
    slug: 'api-security-report',
    name: 'APIs Security Report & Actions',
    tagline: 'Find where a person could read data that is not theirs, and fix it in one click.',
    summary: 'API Maker reads your groups, API users, auth providers, settings and the code of your pre-hooks, and shows where a '
        + 'person could read or change rows that are not theirs. A leak comes with the request that proves it, and many findings '
        + 'with an action that fixes them in one click. The report lives in your Git repository, where your AI assistant can read it too.',
    metaTitle: 'APIs Security Report: Find and Fix Data Leaks – API Maker',
    metaDescription: 'Scan your API Maker account for data leaks: unscoped rows, broad groups, weak tokens and public APIs. Fix them in '
        + 'one click and keep the report in git.',
    facts: [
        { icon: 'fa-magnifying-glass', label: 'Reads', value: 'Groups, API users, auth providers, settings, hooks' },
        { icon: 'fa-gauge-high', label: 'Score', value: '100 minus the open findings, grade A to F' },
        { icon: 'fa-wand-magic-sparkles', label: 'Fixes', value: 'One click, then a new scan' },
        { icon: 'fa-code-branch', label: 'Report', value: 'Markdown and YAML in your Git repository' },
    ],
    scene: API_SECURITY_REPORT,
    points: [
        {
            icon: 'fa-shield-halved',
            title: 'Groups that reach too far',
            text: 'Broad flags like all collections or all system APIs, sensitive system APIs such as EXECUTE_PLAIN_QUERY and GET_SECRET, '
                + 'bulk update and delete grants, and groups nobody uses.',
        },
        {
            icon: 'fa-id-badge',
            title: 'Tokens and public APIs',
            text: 'Passwords inside tokens or stored in clear, providers without a groups column, tokens that live longer than 30 days, '
                + 'and APIs that need no token at all.',
        },
        {
            icon: 'fa-wand-magic-sparkles',
            title: 'Actions that fix it',
            text: 'Add a row scoping pre-hook, add a column to a token, require a person token, freeze a group to an explicit allow-list '
                + 'or revoke grants. You see the code before it is saved.',
        },
    ],
    snippets: [
        {
            title: 'The request that proves a finding',
            file: 'terminal',
            code: [
                '# every row of "orders", with the token of any person allowed on it :',
                'curl "$BASE/api/schema/$ADMIN/shop/main/orders?limit=1000" \\',
                '  -H "x-am-authorization: $APP_TOKEN" \\',
                '  -H "x-am-user-authorization: $PERSON_TOKEN"',
            ].join('\n'),
            note: 'A finding about rows shows how it is exploited. Here any customer gets every order, because no pre-hook of orders '
                + 'reads the person behind the request.',
        },
        {
            title: 'The pre-hook that one click installs',
            file: 'Row scope - orders.ts',
            code: [
                'const OWNER_COLUMN = \'customer_id\';',
                'const IDENTITY_FIELD = \'id\';',
                '',
                'async function main(g: T.IAMGlobal) {',
                '    // Custom APIs, schedulers and events run under their own rules : only real callers are scoped.',
                '    if (!g.req.isApiRequestFromUser) return;',
                '',
                '    const person = g.req.auth?.authAMDB;',
                '    const me = person ? person[IDENTITY_FIELD] : undefined;',
                '    // ... 401 without a person token',
                '',
                '    const scope = { [OWNER_COLUMN]: me };',
                '    // MERGE, never replace : $and keeps what the caller asked for and adds the owner on top',
                '    const merge = (existing: any) => (existing && typeof existing === \'object\' && Object.keys(existing).length',
                '        ? { $and: [existing, scope] }',
                '        : { ...scope });',
                '',
                '    const apiId = g.req.reqInfo?.apiInfo?.id;',
                '    if (QUERY_FIND_APIS.has(apiId)) {',
                '        g.req.query.find = merge(g.req.query.find);',
                '        stamp(g.req.body); // update-by-id and replace-by-id : the owner of a row can not be handed over',
                '        return;',
                '    }',
                '    if (BODY_FIND_APIS.has(apiId)) {',
                '        g.req.body = g.req.body || {};',
                '        g.req.body.find = merge(g.req.body.find);',
                '        if (g.req.body.updateData) stamp(g.req.body.updateData); // update-many',
                '        return;',
                '    }',
                '    // ... save and master-save : the owner is stamped on every row',
                '',
                '    // Fail closed : aggregate and distinct can not be scoped generically, so they are refused.',
                '    g.res.statusCode = T.EStatusCode.FORBIDDEN;',
                '    throw new Error(`API ${apiId} is not available for row scoped users.`);',
                '}',
                'module.exports = main;',
            ].join('\n'),
            note: 'Generated for the owner column and the field of the token you pick, shortened here. Edit it before saving if you want: '
                + 'the report reads the code again on every scan.',
        },
    ],
    useCase: {
        title: 'A shop with customer logins',
        text: 'Customers sign in with their own token and the app calls the generated APIs of orders. The report sees that no pre-hook '
            + 'limits orders to the rows of the caller, shows the request any customer could send to read every order, and installs the '
            + 'pre-hook in one click. The next scan confirms it.',
    },
    videos: [V_SECURITY_REPORT, V_SECURITY_CODE_SCAN],
    limits: [
        'Nothing in a database says who owns a row: the owner column is a scored guess, from a relation to the users table, a column '
            + 'named after it, or names like user_id and created_by. Pick another column in the fix dialog when needed.',
        'Aggregate and distinct can not be scoped by a filter: the generated pre-hook refuses them for row scoped callers. Serve those '
            + 'needs from a custom API.',
        'Automatic scans run while a local client is connected, and commit only when the account has a Git repository.',
    ],
    supabase: {
        text: 'Your Row Level Security policies keep guarding the Supabase APIs of your app: PostgreSQL applies them to each request. '
            + 'The report checks what you add beside them, the APIs and the code of API Maker.',
        path: '/supabase-alternative/row-level-security',
        label: 'Row Level Security on API Maker',
    },
    faqs: [
        {
            q: 'How is the score computed?',
            a: 'Every open finding takes points off 100: 20 for a critical one, 10 for high, 4 for medium and 1 for low. Skipped and fixed '
                + 'findings take nothing. 90 and more is grade A, then B from 75, C from 60, D from 40, and F below.',
        },
        {
            q: 'How often do the automatic scans run?',
            a: 'While a local client is connected, the next scan comes 100 times the duration of the last one later, between 1 and 30 '
                + 'minutes. When nothing changed in the account, nothing is scanned, saved or committed.',
        },
        {
            q: 'Can an AI assistant work with the report?',
            a: 'Yes. It reads report.md in src/api_security_report/, fixes the hooks, groups or providers in their own folders and '
                + 'commits. The next scan shows the result.',
        },
    ],
    docs: [
        { label: 'APIs Security Report & Actions', url: 'https://docs.apimaker.dev/v4/docs/apis-security/api-security-report.html' },
        { label: 'Handle role based permissions', url: 'https://docs.apimaker.dev/v4/docs/authorization/handle-role-based-permissions.html' },
        { label: 'API group permission', url: 'https://docs.apimaker.dev/v4/docs/apis-security/api-group-permission.html' },
        { label: 'Pre-hook', url: 'https://docs.apimaker.dev/v4/docs/apis-all/hooks/preHook-api.html' },
        { label: 'Users of your database', url: 'https://docs.apimaker.dev/v4/docs/authorization/AMDB.html' },
    ],
    related: ['access-management', 'hooks', 'git-deployment'],
};
