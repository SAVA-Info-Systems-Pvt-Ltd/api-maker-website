import type { TopicLink, TopicSection } from './topic-page.types';
import type { WalkCode, WalkStep } from '../shared/walk/walk.types';
import { screen } from '../shared/walk/screens';
import { PACKAGES } from '../shared/editions';

/*
 * The pages about Supabase, shown : a small Supabase app, Team Tasks, moved to the open source API Maker 4.8.1 and used there
 * with supabase-js 2.120 on 29 December 2026. Every screen, command, request, answer and number below comes from that run
 * (api_maker_internal_work/seo_tools/screens has the app and the tools) : change one only after running it again.
 * Two teams use it : Studio North (Maya, Noah, Priya) and Harbor Cafe (Lena). Its database has 6 tables, 10 policies, a queue,
 * a cron job and pgvector ; its folder has 3 Edge Functions.
 */

type Walk = Extract<TopicSection, { kind: 'walk' }>;

const code = (title: string, file: string, lines: string[], more: Partial<WalkCode> = {}): WalkCode => ({ title, file, code: lines.join('\n'), ...more });
const walk = (title: string, accent: string, intro: string, steps: WalkStep[], more: Partial<Walk> = {}): Walk =>
    ({ kind: 'walk', id: 'step-by-step', nav: { label: 'Step by step', icon: 'fa-list-ol' }, title, accent, intro, steps, ...more });

const DOCS = 'https://docs.apimaker.dev/v4/docs/supabase';
const doc = (label: string, page: string) => ({ label, url: `${DOCS}/${page}.html` });
const PANEL = (page: string) => ['Development', 'Supabase', page];

// ── The moving pictures ────────────────────────────────────────────────────────────────────────────────────────

export const LIVE_FILM = screen('sb-live-film', 'Moving picture : two browsers show the same board of tasks. Maya moves a card, and it moves in the browser of Noah. Noah adds a task, and Maya sees it', {},
    'Team Tasks, a small app on supabase-js, with API Maker behind it. Two people, two browsers, recorded in one go.');

export const MOVE_FILM = screen('sb-move-film', 'Moving picture of a terminal : npx api-maker supabase import moves a project in 11 seconds, then npx api-maker supabase restore brings it back in 1.5 seconds', {},
    'There, and back again. The clock at the top right is the real one, the waiting is shortened. The images of PostgreSQL and Redis were on the computer already.');

// ── Steps more than one page has ───────────────────────────────────────────────────────────────────────────────

const lookStep: WalkStep = {
    title: 'Look first',
    text: 'In the folder of your app, the one which holds supabase/. The plan says each step, the ports and what stands in the way. Nothing changes yet.',
    code: [code('It answers in under a second', 'terminal', [
        `npm install ${PACKAGES.client}`,
        'npx api-maker supabase import --plan --db=fresh',
        '',
        'Moving the Supabase project team-notes to API Maker',
        '  1. Checking the project',
        '  2. Keeping a restore point of the code',
        '  5. Writing api_maker/ from supabase/',
        '  6. Making API Maker\'s database (am-db-team-notes) : migrations and seed',
        '  …',
        'Nothing keeps it from starting : run it without --plan.',
    ])],
};

const moveStep: WalkStep = {
    title: 'Move it',
    text: 'One command writes the folder api_maker/ beside supabase/, makes a database of its own, runs your migrations and starts the engine. Our app took 11 seconds. supabase/ stays as it is.',
    code: [code('The same command, without --plan', 'terminal', [
        'npx api-maker supabase import --db=fresh --branch --start',
        '',
        '100 % compatible (41 of 41 work as on Supabase) ; 17 file(s) written',
        'Applied migration 20261201090000',
        'Seeded the database from supabase/seed.sql (3 statements).',
        'Done : team-notes is an API Maker project (100 % compatible).',
    ], { note: '--db=copy, the default, takes the database of your local Supabase with its rows and users. --db=fresh makes a new one from your migrations and your seed.' })],
};

const reportStep: WalkStep = {
    title: 'See what became of each thing',
    where: PANEL('Import report'),
    text: 'Every table, policy, function and trigger of your migrations has a line. What needs a look would stand first.',
    screen: screen('sb-report', 'The import report of API Maker : 100 % works as on Supabase, 42 of 42 objects and functions, and a line for each table', {
        score: 'How much of the project works as before.',
        mails: 'What to set before people use the app on the Internet.',
        each: 'What each statement became.',
    }),
};

const appStep: WalkStep = {
    title: 'Start your app, as every day',
    text: 'The engine answers on the port and with the keys your .env already has. So the app finds its backend where it was : sign-in, tables, files and live updates.',
    code: [code('Nothing to change here', 'src/supabase.ts', [
        "import { createClient } from '@supabase/supabase-js'",
        '',
        'export const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!)',
    ], { note: `Import it from ${PACKAGES.client} instead, and the client also starts the engine when it does not run.` })],
};

const overviewStep: WalkStep = {
    title: 'Look after it in one panel',
    where: PANEL('Overview'),
    text: 'Users, buckets, functions, mails, policies and queues each have a page. The first one has the addresses and the keys.',
    screen: screen('sb-overview', 'The overview of a moved project in the admin panel of API Maker : its addresses, its keys and how it runs', {
        api: 'The address your app uses : SUPABASE_URL.',
        key: 'The key a browser may have. The secret ones are shown in part.',
        db: 'Your PostgreSQL. Policies are applied there.',
    }),
};

const backStep: WalkStep = {
    title: 'Not for you ? Go back',
    text: 'The code returns to the commit it had, and api_maker/ is put away. It took us a second and a half. The database of Supabase was only read, so there is nothing to repair.',
    code: [code('One command', 'terminal', [
        'npx api-maker supabase restore',
        '',
        'Done : team-notes is as it was at 2026-12-29T01:24:40+05:30.',
        'Start Supabase : npx supabase start',
    ])],
};

// ── The pillar, and the comparisons with Supabase ──────────────────────────────────────────────────────────────

export const pillarWalk = (): Walk => walk('A Supabase app,', 'moved while you watch',
    'Team Tasks is a small app for teams, written for Supabase. This is its move to API Maker 4.8.1, with what each command printed.',
    [lookStep, moveStep, reportStep, appStep, overviewStep, backStep],
    { film: LIVE_FILM, more: { label: 'Every detail of the move', path: '/supabase-alternative/migrate' } });

// The third option on the pages « Supabase vs … » : shorter
export const thirdOptionWalk = (): Walk => walk('The third option,', 'tried in a minute',
    'Team Tasks is a small app on supabase-js. Here it runs on API Maker, on one computer, without a change in its code.',
    [lookStep, moveStep, appStep, backStep],
    { film: LIVE_FILM, more: { label: 'The whole move, step by step', path: '/supabase-alternative/migrate' } });

export const migrateWalk = (): Walk => walk('The move,', 'step by step',
    'Recorded on 29 December 2026 with API Maker 4.8.1 and a project of 6 tables, 10 policies and 3 Edge Functions.',
    [lookStep, moveStep, reportStep, appStep, backStep], { film: MOVE_FILM });

// The page of the open source apps which run on API Maker : now your own
export const yourAppWalk = (): Walk => walk('Your app', 'next',
    'What we did with these projects works with yours. This is a small one, Team Tasks, from the first command to the running app.',
    [lookStep, moveStep, reportStep, appStep, backStep], { id: 'your-app', nav: { label: 'Your app next', icon: 'fa-signs-post' }, film: MOVE_FILM });

// The page of what is compatible : see it for your own project, without changing anything
export const checkWalk = (): Walk => walk('Your project,', 'checked before you move',
    'A list on a web page speaks of every project. This speaks of yours, and changes nothing.',
    [
        {
            title: 'Ask for a report only',
            text: 'It reads supabase/ : the migrations, the functions, the settings. It needs no database and writes no file.',
            code: [code('For our sample app', 'terminal', [
                `npm install ${PACKAGES.client}`,
                'npx api-maker supabase import --convert-only --dry-run',
                '',
                'Compatibility : 100 % (42 of 42 objects and functions work as they did on Supabase).',
                '',
                'What                  Count  Needs a look',
                'Policies                 10             0',
                'Functions                 5             0',
                'Extensions                4             0',
                'Edge Functions            3             0',
                'Database webhooks         1             0',
                'Cron jobs                 1             0',
            ])],
        },
        reportStep,
        {
            title: 'Compare the answers',
            text: 'Shadow mode : your app goes on with Supabase, and each read is sent to API Maker too. The panel lists every answer which differs. An empty list after a week says more than any table.',
            code: [code('Where your app runs', '.env', ['API_MAKER_SHADOW=1'])],
            link: doc('Shadow mode', 'client'),
        },
    ]);

// ── Lovable ────────────────────────────────────────────────────────────────────────────────────────────────────

// From Lovable's own guide, docs.lovable.dev/tips-tricks/external-deployment-hosting, read on 29 December 2026
export const LOVABLE_NAMES: TopicSection = {
    kind: 'table',
    id: 'names',
    nav: { label: 'The .env', icon: 'fa-key' },
    title: 'VITE_SUPABASE_URL',
    accent: 'and its brothers',
    intro: 'These names in the .env of the repository say which backend the app uses. Change the values, and the app has a new backend. The code stays.',
    rowTitle: 'Name',
    columns: ['What it is', 'Set it to'],
    rows: [
        { label: 'VITE_SUPABASE_URL', values: ['The address of the backend, for the browser', 'https://api.example.com, your server'] },
        { label: 'VITE_SUPABASE_PUBLISHABLE_KEY', values: ['The key a browser may have', 'PUBLISHABLE_KEY of npx api-maker supabase status -o env'] },
        { label: 'SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY', values: ['The same two, for the server part of a newer app', 'The same two values'] },
        { label: 'VITE_SUPABASE_PROJECT_ID', values: ['The name of the project at Supabase', 'It names no server. Look for it in your code before you remove it'] },
    ],
    note: 'Names which begin with VITE_ are written into the pages when they are built. After a change, build again : a restart is not enough.',
};

export const lovableWalk = (): Walk => walk('Off Lovable,', 'step by step',
    'First the backend, then the pages. Keep the app on Lovable until the new one works, then change the domain.',
    [
        {
            title: 'Get the code, and see what kind of app it is',
            text: 'Git sync gives you the repository. Newer apps use TanStack Start and have a server part. Older ones are React and Vite, and build to plain files. package.json says it.',
            code: [code('One line tells', 'terminal', [
                'git clone https://github.com/you/my-app.git && cd my-app && npm install',
'grep -E "tanstack-config|react-start|nitro" package.json      # finds nothing : an older app, React and Vite',
            ])],
        },
        {
            title: 'Give it a backend of its own',
            text: 'supabase/migrations and supabase/functions are in the repository. The import makes the database from them, and starts the engine on your computer.',
            code: [code('The same command as for any Supabase project', 'terminal', [
                `npm install ${PACKAGES.client}`,
                'npx api-maker supabase import --db=fresh --start',
                'npx api-maker supabase status -o env      # the URL and the keys',
            ])],
            tip: 'Rows and users come by the export of Lovable : More, Database, Manage, Settings, Export data. The passwords are in it, so keep the file out of Git.',
            link: doc('Load the export, bring the files', 'lovable'),
        },
        {
            title: 'Try the app with it',
            text: 'Put the two values into .env and start the app. Sign up : the mail waits in the panel, not in an inbox.',
            screen: screen('sb-mail', 'The mails of sign-in in the admin panel, one of them open with its link and its code', {
                row: 'What your app sent.',
                sms: 'Codes by SMS too.',
                code: 'The link and the code work.',
            }),
        },
        {
            title: 'Host the pages',
            text: 'An older app is a folder of files. A newer one is a Node.js program on port 3000. One Caddyfile holds the pages and the backend, both with HTTPS.',
            code: [
                code('An older app : React and Vite', 'Caddyfile', [
                    'app.example.com {',
                    '    root * /var/www/app             # the folder dist/ of npm run build',
                    '    try_files {path} /index.html',
                    '    file_server',
                    '}',
                    'api.example.com {',
                    '    reverse_proxy 127.0.0.1:54321    # API Maker',
                    '}',
                ], { lang: 'text' }),
                code('A newer app : TanStack Start', 'terminal', [
                    'NITRO_PRESET=node-server npm run build',
                    'node .output/server/index.mjs      # port 3000 : in the Caddyfile, reverse_proxy 127.0.0.1:3000',
                ]),
            ],
        },
        {
            title: 'Then change the domain',
            text: 'Sign in, upload a file, reset a password on the new address first. Set the new address in the providers of sign-in, such as Google. People sign in once more, with the password they have.',
        },
    ]);

// ── Auth ───────────────────────────────────────────────────────────────────────────────────────────────────────

export const authWalk = (): Walk => walk('One person signs up,', 'and what happens',
    'The five moments of a sign-in, with supabase-js, on a computer without any mail provider.',
    [
        {
            title: 'Someone signs up',
            text: 'The same call as on Supabase. With enable_confirmations, the account waits until the address is confirmed.',
            code: [code('And the answer to an early sign-in', 'sign-up.ts', [
                'await supabase.auth.signUp({ email, password, options: { data: { name: \'Omar Haddad\' } } })',
                '',
                'await supabase.auth.signInWithPassword({ email, password })',
                '// 400 email_not_confirmed : Email not confirmed',
            ])],
        },
        {
            title: 'Read the mail in the panel',
            where: PANEL('Mail and SMS'),
            text: 'No mail leaves your computer. Each one waits in the panel, with its link and its code, and so does each SMS.',
            screen: screen('sb-mail', 'The mails of sign-in in the admin panel : a password reset, a sign-in link, a confirmation and an SMS, and one of them open with its link and its code', {
                row: 'Confirmations, sign-in links, resets, invites.',
                sms: 'Codes by SMS too, for any number.',
                code: 'Open one : the link and the code work.',
            }),
        },
        {
            title: 'The person is a user now',
            where: PANEL('Auth'),
            text: 'Users are rows of auth.users in your PostgreSQL, their passwords bcrypt hashes, as Supabase keeps them. That is why nobody needs a new password after a move.',
            screen: screen('sb-auth', 'The users of a project in the admin panel : how people sign in, who confirmed, and the last sign-in of each', {
                ways: 'What is on : email, phone, passkeys, SAML and the others.',
                wait: 'Invited, not confirmed yet.',
                user: 'Signed in a moment ago.',
            }),
        },
        {
            title: 'The token says who asks',
            text: 'It lasts an hour, and supabase-js renews it. Your policies read it with auth.uid() and auth.jwt().',
            code: [code('Inside the access token', 'token.json', [
                '{',
                '    "iss": "http://127.0.0.1:55321/auth/v1",',
                '    "sub": "fca32839-995a-44fc-8ca5-a13078507c57",',
                '    "role": "authenticated",',
                '    "email": "priya@studio-north.example",',
                '    "aal": "aal1",',
                '    "exp": 1798491402',
                '}',
            ], { note: 'Signed with ES256 and a key of the project. The public half is at /auth/v1/.well-known/jwks.json, for any other server which must check a token.' })],
        },
        {
            title: 'Ask for a second factor',
            text: 'Any authenticator app works. After the right code the token says aal2, so a policy can ask for it.',
            code: [code('Enroll, then prove it', 'mfa.ts', [
                "const { data: factor } = await supabase.auth.mfa.enroll({ factorType: 'totp' })",
                '// show factor.totp.qr_code, then ask for the six digits',
                'const { data: challenge } = await supabase.auth.mfa.challenge({ factorId: factor.id })',
                "await supabase.auth.mfa.verify({ factorId: factor.id, challengeId: challenge.id, code })",
                '',
                '// a wrong code : 422 mfa_verification_failed',
                '// the right one : aal1 becomes aal2',
            ])],
            link: doc('Every way to sign in', 'auth'),
        },
    ]);

// ── Mails and SMS ──────────────────────────────────────────────────────────────────────────────────────────────

export const mailWalk = (): Walk => walk('From your computer', 'to a real inbox',
    'Build with no provider. Add one the day real people sign up.',
    [
        {
            title: 'While you build : read them in the panel',
            where: PANEL('Mail and SMS'),
            text: 'Sign up, forget a password, ask for a code by SMS : every message lands here, and nobody else gets one.',
            screen: screen('sb-mail', 'The mails and SMS of sign-in in the admin panel, one of them open with its link and its code', {
                row: 'Your own templates, filled in.',
                sms: 'The code for +15550001111, a number nobody has.',
                code: 'The link and the code work, so you can go on.',
            }),
        },
        {
            title: 'Before the launch : name your provider',
            where: PANEL('Mail and SMS'),
            text: 'The top of the page says how messages go out now, and gives the command for your provider. It writes an Edge Function into your project : yours to read and to change.',
            screen: screen('sb-mail-ways', 'The page Mail and SMS : mails and SMS stay on the computer, the commands which set a provider, and a test', {
                now: 'Now : nothing leaves the computer.',
                command: 'For mails : resend, sendgrid, postmark, smtp or http.',
                sms: 'For SMS : twilio, messagebird, vonage, textlocal or http.',
                test: 'Send one to yourself, the way Auth sends it.',
            }),
        },
        {
            title: 'Give it the key',
            text: 'Keys are secrets of the function : in a file which Git does not get, readable by you alone.',
            code: [code('Then send the test again', 'terminal', [
                'npx api-maker supabase secrets set RESEND_API_KEY=… "MAIL_FROM=Team Tasks <hello@example.com>"',
                'npx api-maker doctor      # says how mails and SMS go out',
            ])],
            link: doc('Each provider, step by step', 'mail'),
        },
    ]);

// ── Row Level Security ─────────────────────────────────────────────────────────────────────────────────────────

export const policiesWalk = (): Walk => walk('Two companies,', 'one table',
    'Studio North and Harbor Cafe use the same app and the same table of tasks. Each must see its own rows only. This is multi-tenant isolation, done by PostgreSQL.',
    [
        {
            title: 'Write who may see a row',
            text: 'One function says whether the caller is in a team. The policies ask it, for reads and for writes.',
            code: [code('In a migration', 'policies.sql', [
                'create function public.is_team_member(team bigint) returns boolean',
                "language sql stable security definer set search_path = '' as $$",
                '  select exists (select 1 from public.team_members m',
                '                 where m.team_id = team and m.user_id = (select auth.uid()))',
                '$$;',
                '',
                'alter table public.tasks enable row level security;',
                'create policy "Members see tasks" on public.tasks for select to authenticated',
                '  using (public.is_team_member(team_id));',
                'create policy "Members add tasks" on public.tasks for insert to authenticated',
                '  with check (public.is_team_member(team_id));',
            ])],
            tip: 'A new table is open until you turn Row Level Security on. The page Policies of the panel says for each table whether it is on.',
        },
        {
            title: 'Look at them as PostgreSQL holds them',
            where: PANEL('Policies'),
            text: 'Not what a file says, but what the database does now.',
            screen: screen('sb-policies', 'The policies of a project in the admin panel : the name of each, for whom it holds and the rows it lets through', {
                name: 'One line for each policy.',
                role: 'For people who signed in. Others get no row.',
                rule: 'The rows it lets through.',
            }),
        },
        {
            title: 'The same call, three callers',
            text: 'The code of the app has no filter by team. A forgotten where can not leak a row, because the database adds it.',
            code: [code('What each one got', 'tasks.ts', [
                "await supabase.from('tasks').select('id, title')",
                '',
                '// Maya, Studio North   8 tasks, all of her team',
                '// Lena, Harbor Cafe    2 tasks : Taste the new soup, Print the winter menu',
                '// nobody signed in     []',
                '',
                "await supabase.from('tasks').insert({ team_id: 1, project_id: 1, title: 'x' })   // as Lena",
                '// 403 42501 : new row violates row-level security policy for table "tasks"',
                '',
                "await supabase.from('tasks').update({ status: 'done' }).eq('id', 3).select()      // as Lena",
                '// []  the task is not hers, so there is nothing to change',
            ])],
        },
        {
            title: 'Test it, so it stays that way',
            text: 'A policy is easy to break in the next migration. A few lines of pgTAP say what must never happen, and run before each deploy.',
            code: [
                code('supabase/tests/tasks_test.sql', 'tasks_test.sql', [
                    'begin;',
                    'select plan(2);',
                    "select set_config('request.jwt.claims', json_build_object('role', 'authenticated',",
                    "  'sub', (select id from auth.users where email = 'lena@harbor-cafe.example'))::text, true);",
                    'set local role authenticated;',
                    "select is((select count(*)::int from public.tasks where team_id = 1), 0, 'Lena sees no task of team 1');",
                    "select is((select count(*)::int from public.tasks where team_id = 2), 2, 'Lena sees her own');",
                    'select * from finish();',
                    'rollback;',
                ]),
                code('The same command as Supabase\'s', 'terminal', [
                    'npx api-maker supabase test db',
                    '',
                    'All tests successful.',
                    'Result: PASS',
                ]),
            ],
            link: doc('More about policies', 'policies'),
        },
    ]);

// ── Storage ────────────────────────────────────────────────────────────────────────────────────────────────────

export const storageWalk = (): Walk => walk('Files of a team,', 'step by step',
    'Avatars for everyone, documents for one team only. We kept them in SeaweedFS, an S3 server on the same computer, to show both ends.',
    [
        {
            title: 'Name the buckets',
            text: 'In the settings, so that every environment gets the same ones. A bucket has its own limits.',
            code: [code('The settings Supabase\'s CLI reads', 'supabase/config.toml', [
                '[storage.buckets.avatars]',
                'public = true',
                'file_size_limit = "2MiB"',
                'allowed_mime_types = ["image/png", "image/webp"]',
                '',
                '[storage.buckets.documents]',
                'public = false',
            ], { note: 'A text file sent to avatars gets 415 : mime type text/plain is not supported.' })],
        },
        {
            title: 'Say who may read a file',
            text: 'Each team has a folder named after its id. A policy on storage.objects compares it with the teams of the caller.',
            code: [
                code('In a migration', 'files.sql', [
                    'create policy "Members read the documents of their team" on storage.objects',
                    '  for select to authenticated using (bucket_id = \'documents\'',
                    '    and public.is_team_member((storage.foldername(name))[1]::bigint));',
                ]),
                code('Lena, of another team', 'files.ts', [
                    "await supabase.storage.from('documents').download('1/offer-printer.txt')",
                    '// 404 NoSuchKey : Object not found',
                    "await supabase.storage.from('documents').upload('1/x.txt', file)",
                    '// 403 AccessDenied : new row violates row-level security policy',
                ]),
            ],
        },
        {
            title: 'Lend a file for a minute',
            text: 'A signed URL opens one file for whoever has the link, until it is too old.',
            code: [code('A link which ends by itself', 'share.ts', [
                "const { data } = await supabase.storage.from('documents').createSignedUrl('1/offer-printer.txt', 60)",
                '// 200 for sixty seconds, then',
                '// 400 InvalidJWT : "exp" claim timestamp check failed',
            ])],
        },
        {
            title: 'Ask for a small picture',
            text: 'The app shows avatars at 64 pixels, and the file has 512. Storage sends the size you ask for, and keeps it for the next one.',
            code: [code('13 KB become 1.8 KB', 'avatar.ts', [
                "supabase.storage.from('avatars').getPublicUrl('maya.png', { transform: { width: 96, height: 96 } })",
            ], { note: 'Turn it on once : [storage.image_transformation] enabled = true.' })],
        },
        {
            title: 'Choose where the bytes live',
            where: PANEL('Storage'),
            text: 'A folder of your server is the default. Or name a bucket of S3, or of a server which speaks S3, and give its keys through the environment.',
            screen: screen('sb-storage', 'The page Storage of the admin panel : two buckets, where the files are kept, and the addresses for apps', {
                public: 'Anyone may read these. The others ask your policies.',
                limit: 'The largest file it takes.',
                kept: 'The S3 bucket which holds the bytes.',
                s3: 'The other way round : aws s3, rclone and boto3 reach your files here.',
            }),
            code: [code('For an S3 server of your own', 'api_maker/config.toml', [
                '[storage]',
                'backend = "s3"',
                '',
                '[storage.s3]',
                'bucket = "team-files"',
                'endpoint = "http://127.0.0.1:8333"',
                'force_path_style = true',
                'access_key_id = "env(STORAGE_S3_ACCESS_KEY_ID)"',
                'secret_access_key = "env(STORAGE_S3_SECRET_ACCESS_KEY)"',
            ], { note: 'npx api-maker doctor then says : the files of Storage can be kept in the bucket team-files.' })],
            link: doc('Every setting, and the move of your files', 'storage'),
        },
    ]);

// ── Realtime ───────────────────────────────────────────────────────────────────────────────────────────────────

export const realtimeWalk = (): Walk => walk('A board which moves', 'for everyone',
    'The film shows the code of these steps at work. No message is sent by hand : the app saves a row, and PostgreSQL tells the rest.',
    [
        {
            title: 'Say which tables tell',
            text: 'In a migration, as on Supabase. Without the first line a table is silent.',
            code: [code('In a migration', 'live.sql', [
                'alter publication supabase_realtime add table public.tasks;',
                'alter table public.tasks replica identity full;   -- for deletes, when you listen with a filter',
            ], { note: 'Of a deleted row PostgreSQL tells the id alone. A filter such as team_id=eq.1 finds nothing in that, so the delete never comes. The second line cures it.' })],
            tip: 'PostgreSQL needs wal_level = logical. The database API Maker makes has it. For your own, npx api-maker doctor says.',
        },
        {
            title: 'Listen, and say you are there',
            text: 'One channel carries both : the changes of the table, and who has the board open.',
            code: [code('The heart of Team Tasks', 'board.ts', [
                "const room = supabase.channel('team-1', { config: { presence: { key: me.name } } })",
                '',
                'room',
                "    .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks', filter: 'team_id=eq.1' },",
                '        ({ eventType, new: task, old }) => {',
                "            if (eventType === 'DELETE') tasks.delete(old.id)",
                '            else tasks.set(task.id, task)',
                '            draw()',
                '        })',
                "    .on('presence', { event: 'sync' }, () => drawPeople(Object.keys(room.presenceState())))",
                "    .subscribe(async status => { if (status === 'SUBSCRIBED') await room.track({ at: Date.now() }) })",
            ])],
        },
        {
            title: 'See who listens',
            where: PANEL('Realtime'),
            text: 'The panel shows the open channels and how many people are in each. A list of your data which stays empty is quickly understood here.',
            screen: screen('sb-realtime', 'The page Realtime of the admin panel : 2 clients now, the table which sends its changes, and a channel with 2 people', {
                clients: 'Browsers connected now.',
                table: 'The tables of the publication.',
                channel: 'The channel of the board, with two people.',
            }),
        },
    ], { film: LIVE_FILM });

// How much one engine carries : many.mjs and speed.mjs of the tools, on a Mac, everything on the same machine
export const REALTIME_MEASURED: TopicSection = {
    kind: 'table',
    id: 'measured',
    nav: { label: 'Measured', icon: 'fa-gauge-high' },
    title: 'A thousand listeners,',
    accent: 'measured',
    intro: 'We let clients listen to the table of tasks, then changed one task. Engine, database and clients ran on one Mac, so no network is in these numbers.',
    rowTitle: 'What',
    columns: ['Result'],
    rows: [
        { label: 'From the save to the other browser', values: ['53 ms, the median of 40 changes'] },
        { label: '1,000 clients listen', values: ['A change reached the last of them after 0.12 to 0.13 seconds, five times in a row'] },
        { label: 'Memory of the engine', values: ['42 MB before they came, 71 MB with all 1,000'] },
    ],
    note: 'API Maker 4.8.1, 29 December 2026. Over the Internet, add the way to your server and back.',
};

// Which one for an app whose data is in PostgreSQL ?
export const REALTIME_CHOICES: TopicSection = {
    kind: 'table',
    id: 'choices',
    nav: { label: 'SSE, Ably, polling', icon: 'fa-code-compare' },
    title: 'Realtime, server-sent events',
    accent: 'or Ably ?',
    intro: 'For an app whose data is in PostgreSQL. The hard part is not to send a message, but to know that a row changed, and who may see it.',
    rowTitle: 'Way',
    columns: ['Who notices the change', 'Who may see it', 'Take it when'],
    rows: [
        { label: 'Realtime, on Supabase or API Maker', values: ['PostgreSQL itself, whoever changed the row', 'Your policies, for each listener', 'What you show is rows of your database'] },
        { label: 'Server-sent events (SSE)', values: ['Your own code, which must hear of the change', 'Your own code', 'One endpoint streams one thing, such as the answer of an AI model. It goes one way'] },
        { label: 'Ably', values: ['Your server publishes, or Ably\'s connector for Postgres reads an outbox table', 'Tokens for channels, which your server makes', 'You need messages in order, everywhere in the world, from a service which only does that'] },
        { label: 'Asking every few seconds', values: ['Nobody : you see it at the next question', 'The same rules as any read', 'A few people, and a delay does not matter'] },
    ],
    note: 'Ably : a hosted Pub/Sub service, by its own docs, read on 29 December 2026.',
};

// ── Edge Functions ─────────────────────────────────────────────────────────────────────────────────────────────

export const functionsWalk = (): Walk => walk('Web scraping with an Edge Function,', 'step by step',
    'A function which reads the price of a product from its page. Good shops write it into the page for search engines, as JSON-LD, so there is no need to guess from the HTML.',
    [
        {
            title: 'Start a function',
            text: 'The command writes a small one which already answers. It lives in supabase/functions, so it still runs on Supabase too.',
            code: [code('As with the Supabase CLI', 'terminal', ['npx api-maker supabase functions new page-price'])],
        },
        {
            title: 'Fetch the page, read the price',
            text: 'fetch, streams and JSON are built into Deno. For pages without JSON-LD, import a parser such as npm:cheerio.',
            code: [code('The whole function', 'supabase/functions/page-price/index.ts', [
                'Deno.serve(async (request) => {',
                '    const { url } = await request.json();',
                "    const page = await fetch(url, { headers: { 'User-Agent': 'price-watch/1.0 (+https://example.com/bot)' } });",
                '    if (!page.ok) return Response.json({ error: `The page answered ${page.status}` }, { status: 502 });',
                '',
                '    const html = await page.text();',
                '    for (const [, json] of html.matchAll(/<script[^>]+application\\/ld\\+json[^>]*>([\\s\\S]*?)<\\/script>/g)) {',
                '        const data = JSON.parse(json);',
                "        if (data['@type'] !== 'Product') continue;",
                '        const { price, priceCurrency, availability } = data.offers;',
                '        console.log(`${data.name} : ${price} ${priceCurrency}`);',
                "        return Response.json({ name: data.name, price, priceCurrency, inStock: availability.endsWith('InStock') });",
                '    }',
                "    return Response.json({ error: 'No product on this page' }, { status: 404 });",
                '});',
            ])],
            tip: 'Ask robots.txt and the terms of the site first, say who you are in the User-Agent, and do not ask more often than you need.',
        },
        {
            title: 'Call it',
            text: 'No deploy : a saved file is what the next call runs. The first call started the function, the next ones took about 20 ms, with the page on the same computer.',
            code: [code('From the app, and what came back', 'price.ts', [
                "const { data } = await supabase.functions.invoke('page-price', { body: { url } })",
                '',
                '{ "name": "Desk Lamp", "price": "39.90", "priceCurrency": "EUR", "inStock": true }',
            ])],
        },
        {
            title: 'Read what it wrote',
            where: PANEL('Edge Functions'),
            text: 'What a function prints shows in the panel, beside its address and who may call it.',
            screen: screen('sb-functions', 'Three Edge Functions in the admin panel with their address, their state and who may call them, and the last lines they wrote', {
                address: 'The address is the one supabase-js uses.',
                who: 'verify_jwt : only people who signed in.',
                wrote: 'console.log of the function.',
            }),
        },
        {
            title: 'Give it a key',
            where: PANEL('Secrets'),
            text: 'Most functions call another service. Set its key with one command, read it with Deno.env.get. The panel shows the name and a digest, never the value.',
            screen: screen('sb-secrets', 'The secrets of the Edge Functions in the admin panel : their names, where each comes from and a digest', {
                engine: 'Supabase\'s own names are there by themselves.',
                yours: 'Yours, from npx api-maker supabase secrets set.',
                digest: 'Compare two servers without seeing the value.',
            }),
        },
        {
            title: 'Run it every morning',
            text: 'pg_cron calls the function on a schedule, as on Supabase. Or let a scheduler of API Maker do it, in TypeScript.',
            code: [code('Each day at 6', 'prices.sql', [
                "select cron.schedule('prices', '0 6 * * *', $$",
                "  select net.http_post(url := 'https://api.example.com/functions/v1/page-price',",
                "    headers := '{\"Content-Type\": \"application/json\"}'::jsonb,",
                "    body := '{\"url\": \"https://shop.example/desk-lamp\"}'::jsonb)",
                '$$);',
            ])],
            link: { label: 'Cron jobs and schedulers', path: '/supabase-alternative/cron' },
        },
    ]);

// ── REST ───────────────────────────────────────────────────────────────────────────────────────────────────────

export const restWalk = (): Walk => walk('One table,', 'four requests',
    'The table of tasks, asked over plain HTTP. Any language can do this, with or without a Supabase library.',
    [
        {
            title: 'Read, with a filter and an order',
            text: 'The address is the table. select picks the columns, a column name filters, order sorts. The policies decide which rows exist for this caller.',
            code: [code('What is to do, the next first', 'http', [
                'GET /rest/v1/tasks?select=id,title&status=eq.todo&order=due_on',
                'apikey: <publishable key>',
                'Authorization: Bearer <token of Maya>',
                '',
                '200  [ { "id": 5, "title": "Send the invoice to the printer" },',
                '       { "id": 3, "title": "Check the site on a phone" } ]',
            ])],
        },
        {
            title: 'Bring the related rows along',
            text: 'A foreign key is enough. Name the other table in select, and its row comes inside.',
            code: [code('Each task with its project', 'http', [
                'GET /rest/v1/tasks?select=title,project:projects(name)&limit=1&order=due_on',
                '',
                '200  [ { "title": "Pick the products on sale", "project": { "name": "Autumn sale" } } ]',
            ])],
        },
        {
            title: 'Let the database add it up',
            text: 'One row for each status, in place of a thousand rows sent to the browser.',
            code: [code('Tasks and hours by status', 'http', [
                'GET /rest/v1/tasks?select=status,count(),hours.sum()',
                '',
                '200  [ { "status": "doing", "count": 2, "sum": 8.5 },',
                '       { "status": "todo",  "count": 2, "sum": 2.5 },',
                '       { "status": "done",  "count": 2, "sum": 10 } ]',
            ], { note: 'Off until you say aggregates = true under [api], as on Supabase. Until then : PGRST123.' })],
        },
        {
            title: 'Call a function of yours',
            text: 'What a filter can not say goes into a SQL function. It is one more address.',
            code: [code('Search', 'http', [
                'POST /rest/v1/rpc/search_tasks',
                '{ "words": "site" }',
                '',
                '200  [ { "id": 3, "title": "Check the site on a phone", … } ]',
            ])],
        },
    ]);

// Each one was provoked on API Maker 4.8.1 : errors.mjs of the tools
export const REST_ERRORS: TopicSection = {
    kind: 'table',
    id: 'errors',
    nav: { label: 'Errors', icon: 'fa-triangle-exclamation' },
    title: 'What PGRST116 and the others',
    accent: 'want from you',
    intro: 'PGRST is the prefix of PostgREST\'s own errors. Five digits without it come from PostgreSQL. API Maker gives the same codes and the same words.',
    rowTitle: 'Code',
    columns: ['What it says', 'What to do'],
    rows: [
        { label: 'PGRST116', values: ['Cannot coerce the result to a single JSON object. The result contains 0 rows', 'single() wants exactly one row. Use maybeSingle(), and look whether a policy hides it'] },
        { label: 'PGRST205', values: ['Could not find the table \'public.task\' in the schema cache', 'A typing error, or the migration did not run on this database'] },
        { label: 'PGRST204', values: ['Could not find the \'owner\' column of \'tasks\' in the schema cache', 'You save a column which the table does not have'] },
        { label: 'PGRST200', values: ['Could not find a relationship between \'tasks\' and \'labels\'', 'Add the foreign key between the two tables'] },
        { label: 'PGRST202', values: ['Could not find the function public.search_tasks(word)', 'The name, or the name of an argument, differs from the function'] },
        { label: 'PGRST301', values: ['Expected 3 parts in JWT; got 1', 'What you send as a token is none. Look at the header Authorization'] },
        { label: '42501', values: ['new row violates row-level security policy for table "tasks"', 'No policy lets this person write this row'] },
        { label: '23505', values: ['duplicate key value violates unique constraint', 'The row is there already. Use upsert() when that is fine'] },
        { label: '23503', values: ['insert or update on table "tasks" violates foreign key constraint', 'The row it points at does not exist'] },
        { label: '22P02', values: ['invalid input syntax for type uuid: "maya"', 'A value of the wrong type, often a name in place of an id'] },
    ],
    note: 'Every other code, with its status and its cure, is in the docs : Error codes.',
};

// ── Local development ──────────────────────────────────────────────────────────────────────────────────────────

export const localWalk = (): Walk => walk('A day of work,', 'on your computer',
    'The commands you know, with npx api-maker in front. The times are from our Mac.',
    [
        {
            title: 'Start',
            text: 'The engine was ready in half a second. From a computer where PostgreSQL and Redis were stopped too, it took a second and a half.',
            code: [code('Everything your .env needs', 'terminal', [
                'npx api-maker dev',
                'npx api-maker supabase status -o env      # API_URL, ANON_KEY, DB_URL, MAILPIT_URL …',
            ], { note: 'What runs then : the engine, 31 MB of memory at rest in our project, PostgreSQL and Redis in Docker, and a sandbox for your Edge Functions.' })],
        },
        {
            title: 'Change a table',
            text: 'A new migration, applied to your local database. Then the types your editor uses, written again.',
            code: [code('Three commands', 'terminal', [
                'npx api-maker supabase migration new files_and_jobs',
                'npx api-maker supabase migration up',
                'npx api-maker supabase gen types typescript > src/database.types.ts',
            ])],
        },
        {
            title: 'Sign in as anyone',
            where: PANEL('Mail and SMS'),
            text: 'Sign up with any address or number. The mail or the code waits in the panel, and tests read it with the API of Mailpit.',
            screen: screen('sb-mail', 'The mails and SMS of sign-in in the admin panel, one of them open with its link and its code', {
                row: 'Each mail your app sent today.',
                sms: 'The code of an SMS.',
                code: 'What the person would read.',
            }),
        },
        {
            title: 'Test, and start over',
            text: 'The pgTAP tests of supabase/tests run in under a second here. db reset makes the database again from your migrations and your seed.',
            code: [code('Before you push', 'terminal', [
                'npx api-maker supabase test db       # Files=1, Tests=2 … Result: PASS',
                'npx api-maker supabase db reset',
            ])],
            tip: 'db reset deletes what the local database held, the files of Storage too. It refuses to touch a database which API Maker did not make.',
            link: doc('Every command', 'cli'),
        },
    ]);

// ── Cron ───────────────────────────────────────────────────────────────────────────────────────────────────────

export const cronWalk = (): Walk => walk('A reminder every morning,', 'step by step',
    'Each task which is due gets a message in a queue. We ran the job every minute to see it work.',
    [
        {
            title: 'Write the job',
            text: 'A name, a schedule and a line of SQL. Keep it in a migration, so that every environment has it.',
            code: [code('At 8 every morning', 'reminders.sql', [
                'create extension if not exists pg_cron;',
                "select cron.schedule('morning-reminders', '0 8 * * *', $$",
                "  select pgmq.send('reminders', jsonb_build_object('task', t.id, 'title', t.title))",
                '  from public.tasks t',
                "  where t.status <> 'done' and t.due_on <= current_date + 1",
                '$$);',
            ])],
            tip: 'pg_cron counts in UTC. 0 8 is 9 in the morning in Berlin in winter, and 10 in summer.',
        },
        {
            title: 'See whether it ran',
            text: 'PostgreSQL keeps every run. This is the first place to look when nothing happened.',
            code: [code('The last runs', 'psql', [
                'select status, return_message, end_time - start_time as took',
                'from cron.job_run_details order by start_time desc limit 3;',
                '',
                '  status   | return_message |      took',
                ' succeeded | 2 rows         | 00:00:00.015135',
            ], { lang: 'text' })],
        },
        {
            title: 'Take the messages',
            where: PANEL('Queues'),
            text: 'A worker reads them one by one. A message which is read hides for a while, and comes back if the worker does not finish.',
            screen: screen('sb-queues', 'A queue in the admin panel : four messages, how often each was read and when it came', {
                message: 'What the job sent.',
                reads: 'How often it was read. More than once : a worker failed.',
                send: 'Send one by hand, to try the worker.',
            }),
            link: { label: 'Queues, step by step', path: '/supabase-alternative/queues' },
        },
    ]);

// ── Queues, GraphQL, the panel ─────────────────────────────────────────────────────────────────────────────────

export const queuesWalk = (): Walk => walk('One message,', 'from the app to the worker',
    'A reminder for a task, sent, read and put away with supabase-js. The answers are the ones we got.',
    [
        {
            title: 'Make the queue, and open it to apps',
            where: PANEL('Queues'),
            text: 'A migration makes it. The button Expose to the API of the page Queues adds the functions of pgmq_public, as Supabase\'s dashboard does.',
            code: [code('In a migration', 'queue.sql', ['create extension if not exists pgmq;', "select pgmq.create('reminders');"])],
        },
        {
            title: 'Send, read, put away',
            text: 'A message which is read hides for the seconds you say. Archive it when the work is done. If the worker fails, it comes back by itself.',
            code: [code('The worker, with the secret key', 'worker.ts', [
                "const queue = supabase.schema('pgmq_public')",
                "await queue.rpc('send', { queue_name: 'reminders', message: { task: 5, to: 'noah@studio-north.example' }, sleep_seconds: 0 })   // [1]",
                "const { data } = await queue.rpc('read', { queue_name: 'reminders', sleep_seconds: 30, n: 1 })",
                '// [ { "msg_id": 1, "read_ct": 1, "message": { "task": 5, "to": "noah@studio-north.example" }, … } ]',
                "await queue.rpc('archive', { queue_name: 'reminders', message_id: data[0].msg_id })   // true",
            ])],
            tip: 'With the token of a person, read gives 42501, permission denied, until you grant the table of the queue to authenticated.',
        },
        {
            title: 'Look into it',
            where: PANEL('Queues'),
            text: 'The messages which wait, and the archive beside them.',
            screen: screen('sb-queues', 'A queue in the admin panel : four messages, how often each was read and when it came', {
                message: 'What was sent.',
                reads: 'How often it was read.',
                send: 'Send one by hand.',
            }),
        },
    ]);

export const graphqlWalk = (): Walk => walk('Try a query', 'before you write the client',
    'The page GraphQL of the panel runs a query and shows the answer, as a visitor or as your server.',
    [
        {
            title: 'Ask for three open tasks',
            where: PANEL('GraphQL'),
            text: 'A table tasks becomes tasksCollection, with filter, first and the fields you name. As a visitor the list is empty here : the policies want a signed-in person.',
            screen: screen('sb-graphql', 'The page GraphQL of the admin panel : a query for three open tasks, run with the secret key, and its answer', {
                query: 'pg_graphql names the collection after the table.',
                as: 'A visitor, or your server.',
                answer: 'edges and nodes, as Relay wants them.',
            }),
        },
    ]);

export const studioWalk = (): Walk => walk('A project', 'in the panel',
    'Real screens of Team Tasks, a small Supabase app which runs on API Maker 4.8.1.',
    [
        overviewStep,
        {
            title: 'Your users',
            where: PANEL('Auth'),
            text: 'Who signed up, how, and when they came last. Search one, or remove one.',
            screen: screen('sb-auth', 'The users of a project in the admin panel : how people sign in, who confirmed, and the last sign-in of each', {
                ways: 'What is on for this project.',
                wait: 'Not confirmed yet.',
                user: 'Signed in a moment ago.',
            }),
        },
        {
            title: 'Your functions, and what they print',
            where: PANEL('Edge Functions'),
            text: 'Their addresses, who may call them, and the last lines of console.log.',
            screen: screen('sb-functions', 'Three Edge Functions in the admin panel with their address, their state and who may call them, and the last lines they wrote', {
                address: 'Copy the address.',
                who: 'Anyone, or people who signed in.',
                wrote: 'What the function wrote.',
            }),
        },
        {
            title: 'Who may see which row',
            where: PANEL('Policies'),
            text: 'The policies as the database holds them now.',
            screen: screen('sb-policies', 'The policies of a project in the admin panel : the name of each, for whom it holds and the rows it lets through', {
                name: 'One line for each policy.',
                role: 'For whom.',
                rule: 'Which rows.',
            }),
        },
        {
            title: 'What was sent to others',
            where: PANEL('Webhooks'),
            text: 'A database webhook tells another program about a new row. Here is each delivery, with the answer it got.',
            screen: screen('sb-webhooks', 'A database webhook in the admin panel : it sends each new task to another program, and the last delivery got 200', {
                on: 'When it sends.',
                to: 'Where to.',
                answer: 'What came back.',
            }),
        },
    ]);

// ── Client libraries ───────────────────────────────────────────────────────────────────────────────────────────

// Compiled and run against the project : java/Tasks.java and rust/ of the tools
export const HTTP_CLIENTS: TopicSection = {
    kind: 'code',
    id: 'plain-http',
    nav: { label: 'Java, Rust, plain HTTP', icon: 'fa-globe' },
    title: 'No library for your language ?',
    accent: 'HTTP is enough',
    intro: 'Sign in, then ask. Two requests, in Java with nothing but the JDK, and in Rust with reqwest. Both ran against API Maker 4.8.1.',
    snippets: [
        code('Java 11 or newer, without a library', 'Tasks.java', [
            'import java.net.URI;',
            'import java.net.http.*;',
            '',
            'public class Tasks {',
            '    static final String URL = System.getenv("SUPABASE_URL"), KEY = System.getenv("SUPABASE_PUBLISHABLE_KEY");',
            '    static final HttpClient http = HttpClient.newHttpClient();',
            '',
            '    static String send(String method, String path, String token, String body) throws Exception {',
            '        var request = HttpRequest.newBuilder(URI.create(URL + path))',
            '            .header("apikey", KEY).header("Content-Type", "application/json")',
            '            .method(method, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(body));',
            '        if (token != null) request.header("Authorization", "Bearer " + token);',
            '        return http.send(request.build(), HttpResponse.BodyHandlers.ofString()).body();',
            '    }',
            '',
            '    public static void main(String[] args) throws Exception {',
            '        var session = send("POST", "/auth/v1/token?grant_type=password", null,',
            '            "{\\"email\\":\\"maya@studio-north.example\\",\\"password\\":\\"" + System.getenv("PASSWORD") + "\\"}");',
            '        var token = session.replaceAll(".*\\"access_token\\":\\"([^\\"]+)\\".*", "$1");',
            '',
            '        System.out.println(send("GET", "/rest/v1/tasks?select=id,title,project:projects(name)&status=eq.todo", token, null));',
            '    }',
            '}',
        ], { note: 'It printed : [{"id":5,"title":"Send the invoice to the printer","project":{"name": "Autumn sale"}}, …]. In a real app read the token with your JSON library.' }),
        code('Rust, with reqwest', 'main.rs', [
            'let session: Session = http',
            '    .post(format!("{url}/auth/v1/token?grant_type=password"))',
            '    .header("apikey", &key)',
            '    .json(&json!({ "email": email, "password": password }))',
            '    .send().await?.error_for_status()?.json().await?;',
            '',
            'let tasks: Vec<Task> = http',
            '    .get(format!("{url}/rest/v1/tasks?select=id,title,hours&status=eq.todo&order=due_on"))',
            '    .header("apikey", &key)',
            '    .bearer_auth(&session.access_token)',
            '    .send().await?.error_for_status()?.json().await?;',
        ]),
    ],
};

export const RUST_CLIENT: TopicSection = {
    kind: 'code',
    id: 'from-rust',
    nav: { label: 'Supabase from Rust', icon: 'fa-laptop-code' },
    title: 'Use Supabase from Rust,',
    accent: 'the whole program',
    intro: 'Your own service is in Rust ? Two requests with reqwest sign a person in and read their rows. We ran it against API Maker : the same code works on Supabase.',
    snippets: [
        code('Sign in, then read the tasks', 'main.rs', [
            'use serde::Deserialize;',
            'use serde_json::json;',
            '',
            '#[derive(Deserialize)]',
            'struct Session { access_token: String }',
            '',
            '#[derive(Deserialize)]',
            'struct Task { id: i64, title: String, hours: f64 }',
            '',
            '#[tokio::main]',
            'async fn main() -> Result<(), Box<dyn std::error::Error>> {',
            '    let (url, key) = (std::env::var("SUPABASE_URL")?, std::env::var("SUPABASE_PUBLISHABLE_KEY")?);',
            '    let http = reqwest::Client::new();',
            '',
            '    // The token says who asks, and the policies of the database do the rest',
            '    let session: Session = http',
            '        .post(format!("{url}/auth/v1/token?grant_type=password"))',
            '        .header("apikey", &key)',
            '        .json(&json!({ "email": "maya@studio-north.example", "password": std::env::var("PASSWORD")? }))',
            '        .send().await?.error_for_status()?.json().await?;',
            '',
            '    let tasks: Vec<Task> = http',
            '        .get(format!("{url}/rest/v1/tasks?select=id,title,hours&status=eq.todo&order=due_on"))',
            '        .header("apikey", &key)',
            '        .bearer_auth(&session.access_token)',
            '        .send().await?.error_for_status()?.json().await?;',
            '',
            '    for task in tasks {',
            '        println!("{:>3}  {:<34} {} h", task.id, task.title, task.hours);',
            '    }',
            '    Ok(())',
            '}',
        ]),
        code('Cargo.toml, and what it printed', 'terminal', [
            'cargo add reqwest --features json',
            'cargo add serde --features derive',
            'cargo add serde_json',
            'cargo add tokio --features macros,rt-multi-thread',
            'cargo run',
            '',
            '  5  Send the invoice to the printer    0.5 h',
            '  3  Check the site on a phone          5 h',
            ' 11  Print the price tags               1 h',
        ]),
    ],
};

// ── Self-hosted ────────────────────────────────────────────────────────────────────────────────────────────────

// Tried with Caddy 2.11 : REST, Auth, Storage, functions over HTTP/2, and the WebSocket of Realtime
export const CADDY: TopicSection = {
    kind: 'table',
    id: 'caddy',
    nav: { label: 'Caddy and Supabase', icon: 'fa-lock' },
    title: 'Supabase vs Caddy ?',
    accent: 'You need both',
    intro: 'They do different jobs. Caddy is a web server : it stands at the door, with the certificate of your domain. Behind it runs the backend, Supabase or API Maker.',
    rowTitle: 'Job',
    columns: ['Caddy', 'Self-hosted Supabase', 'API Maker'],
    rows: [
        { label: 'HTTPS and its certificate', values: ['Yes, by itself, for your domain', 'By a proxy in front, such as Caddy : its guide says so', 'By a proxy in front, such as Caddy'] },
        { label: 'Which request goes where', values: ['To one address behind it', 'A gateway, Envoy, to each service', 'Inside the engine'] },
        { label: 'Keys and tokens', values: ['No', 'The gateway and each service', 'The engine'] },
        { label: 'Tables, users, files, live updates', values: ['No', 'Yes, by its services', 'Yes, by one program'] },
    ],
};

export const CADDYFILE: TopicSection = {
    kind: 'code',
    id: 'https',
    title: 'HTTPS in front,',
    accent: 'three lines',
    intro: 'Point the domain at your server, write this, start Caddy. It gets the certificate and renews it. REST, Auth, Storage, functions and the WebSockets of Realtime all went through in our test.',
    snippets: [
        code('The whole Caddyfile', 'Caddyfile', [
            'api.example.com {',
            '    reverse_proxy 127.0.0.1:54321',
            '}',
        ], { lang: 'text', note: 'Then set external_url = "https://api.example.com" below [api] of api_maker/config.toml : the links in mails and the addresses of sign-in use it.' }),
        code('Is it there ?', 'terminal', [
            'curl https://api.example.com/auth/v1/health -H "apikey: <publishable key>"',
            '',
            '{"version":"v2.199.0","name":"GoTrue","description":"GoTrue is a user registration and authentication API"}',
        ], { note: 'API Maker says the version of GoTrue it answers like.' }),
    ],
};

// Links the pages of the family share
export const TRY_LINK: TopicLink = { label: 'A Supabase app, moved while you watch', path: '/supabase-alternative', text: 'Six steps with what each command printed', icon: 'fa-circle-play' };
