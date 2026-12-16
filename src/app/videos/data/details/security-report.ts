// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "What a data leak is: one customer reads the order of another",
        "The two gates of every request: the API gate and the row gate",
        "Scan the account: a score out of 100 and six questions",
        "Read a finding: why it matters, the APIs it opens, the evidence, the fix",
        "Fix it step by step: groups, system APIs, person tokens, row scoping hooks",
        "Skip a finding with a reason, and follow the score scan after scan",
        "Print the report, automatic scans, and the report in Git for AI assistants"
    ],
    chapters: [
        {
            t: 0,
            title: "Intro"
        },
        {
            t: 15,
            title: "Why data leaks happen"
        },
        {
            t: 67,
            title: "A data leak"
        },
        {
            t: 122,
            title: "Two gates"
        },
        {
            t: 200,
            title: "The weak account"
        },
        {
            t: 251,
            title: "Scan and score"
        },
        {
            t: 322,
            title: "Six questions"
        },
        {
            t: 372,
            title: "How the scan works"
        },
        {
            t: 419,
            title: "Read a finding"
        },
        {
            t: 485,
            title: "Fix it"
        },
        {
            t: 501,
            title: "Fix: narrow a group"
        },
        {
            t: 553,
            title: "Fix: system APIs"
        },
        {
            t: 606,
            title: "Fix: skip with a reason"
        },
        {
            t: 648,
            title: "Fix: person token"
        },
        {
            t: 710,
            title: "Fix: row scoping hook"
        },
        {
            t: 820,
            title: "Fix: a hook switched off"
        },
        {
            t: 893,
            title: "Fixes that are yours"
        },
        {
            t: 917,
            title: "The score"
        },
        {
            t: 940,
            title: "Export and print"
        },
        {
            t: 977,
            title: "Automatic scans"
        },
        {
            t: 1011,
            title: "Git and AI"
        },
        {
            t: 1046,
            title: "Best practices"
        },
        {
            t: 1073,
            title: "Recap"
        }
    ],
    tags: [
        "API security",
        "API security scanner",
        "data leak detection",
        "broken object level authorization",
        "IDOR",
        "OWASP API security",
        "security report"
    ],
    transcript: [
        {
            t: 0,
            title: "Intro",
            text: "Your APIs work, and every test passes. But can one customer read the data of another customer? API Maker checks this for your whole account. Then it helps you fix every hole, one click at a time."
        },
        {
            t: 16,
            title: "Why data leaks happen",
            text: "Most data leaks in APIs do not come from clever attacks. They come from small mistakes that nobody checked. Security reviews are done by hand, often just before a release. An app token reads every row of a table, not only the rows of one person. A wildcard permission opens every table, even the ones you add next year. A hook looks right, but filters only some of the APIs."
        },
        {
            t: 42,
            text: "And code written fast, by people or by AI assistants, takes these holes to production. API Maker changes this. It scans your whole account after every change. It shows the proof of every problem. It fixes most of them in one click, with the same checks as the admin panel. And it keeps every decision in Git, next to your code."
        },
        {
            t: 67,
            title: "A data leak",
            text: "Let us start with a real example. Diya and Kabir are two customers of Calm Home, and both use its shop app. Diya signs in, and her phone asks for orders, with two tokens: the token of the app, and her own token. The app may read orders, so the request goes through. But nothing limits the rows to her orders. So Diya changes one number in the request, the customer number, to five."
        },
        {
            t: 95,
            text: "And she gets the order of Kabir, with its number and its total. This is a data leak. There is no bug in the code: the API did what it was asked. It only misses one rule: a customer may read only their own orders. A row scoping hook adds this rule to every request. With it, the same request gets no rows at all. The report finds such tables before Diya does."
        },
        {
            t: 122,
            title: "Two gates",
            text: "So how does API Maker decide what a request may read? Every request passes two gates. The first one is the API gate. It reads the token of the API user, in the header x-am-authorization. The API user is your app, like the shop app, and its groups decide which APIs it may call. The second one is the row gate. It reads the token of the person who signed in, in the header x-am-user-authorization, and it decides which rows belong to this person."
        },
        {
            t: 157,
            text: "A pre-hook does this job: it adds a filter, like customer_id equals the customer of the token. Without this filter, an app that may read a table reads every row of it. The report checks both gates, for every table of your account. Here is our plan. First, an account with a few common mistakes. We scan it, and look at its score. We see the six questions the scan asks, and how it finds the answers."
        },
        {
            t: 185,
            text: "We read one finding, part by part. Then we fix the problems one by one, and watch the score go up. And at the end, we print the report, and see how it stays fresh in Git, for your team and your AI assistants."
        },
        {
            t: 200,
            title: "The weak account",
            text: "To see the report at work, we need an account with some mistakes. Here is Calm Home, after a busy sprint. Customers can now sign in to the shop app. Their logins are in a table in PostgreSQL, and the auth provider app_login checks them. The customer app got its own group of APIs. A back office tool got two very powerful system APIs: Execute plain query, and Get secret keys."
        },
        {
            t: 226,
            text: "The countries table was made public, so the app can show it before anybody signs in. A developer switched off the hook of support tickets while debugging, and forgot to switch it on again. And the Default group, as in every new account, still reaches everything. Each change looks harmless on its own. But together, the token of the customer app reads all 180 orders of 59 customers."
        },
        {
            t: 252,
            title: "Scan and score",
            text: "Let us find these problems. Open the Security menu, and then APIs Security Report and Actions. Before the first scan, the page lists what the scan checks. We will look at each of these in a moment. A switch also lets the scan list the tables found in the databases themselves. For this demo, we turn it off, and scan only what API Maker already knows. Now, click Scan the account."
        },
        {
            t: 279,
            text: "The scan takes less than a second. The score is zero out of a hundred, with grade F: unprotected. How is it counted? Each open finding takes points away from a hundred: twenty for a critical, ten for a high, four for a medium, and one for a low. So a few critical findings are enough to reach zero. Below, Where the risks are shows one line for each question of the scan, with its open findings."
        },
        {
            t: 307,
            text: "A green tick means that nothing was found there. Click a severity, like critical, and the list shows only those findings. One click clears the filter. The findings are grouped by question, and the worst ones come first."
        },
        {
            t: 323,
            title: "Six questions",
            text: "So, what are these six questions? The API gate: what may each app call? For example, a group that reaches every table. The row gate: may a person read only their own rows? For example, orders with no filter on the customer. Public access: which APIs answer without any token at all? Anybody on the internet can call them. Auth providers: are the logins of your users made safely? For example, passwords kept as plain text, or tokens that last too long."
        },
        {
            t: 357,
            text: "Code: does your own code leak data? For example, a custom API that returns the password column. And hygiene: loose ends, like a group that nobody uses, which hide the real problems."
        },
        {
            t: 372,
            title: "How the scan works",
            text: "How does the scan find all this? It does not attack your server, and it never runs your code. It reads your account: the groups, the API users, the auth providers, the settings, the secrets, the schemas, and the code. For every table, it works out which groups reach it, and through which APIs. It finds the column that says who owns a row, like customer_id in orders: from a relation to the users table, from its name, or from a common name like user id."
        },
        {
            t: 404,
            text: "It reads every pre-hook, in any of the eight languages, to check that its filter really comes from the person. Then rules turn all of this into findings. The scan is written in Rust, and it takes well under a second."
        },
        {
            t: 420,
            title: "Read a finding",
            text: "Now let us read one finding, part by part. Open the finding of orders, in MySQL. The top shows the severity, here high, the question, here the row gate, and the table, orders. The title says the problem in one line: orders belongs to persons, but its APIs need no person token. Why it matters explains it. Each order has an owner, in the column customer_id. But the APIs of orders ask only for the token of the app."
        },
        {
            t: 450,
            text: "So API Maker can not know who the person is, and every user of the app sees every order. Below are the APIs of orders that are open: the ones that read, change, and delete. Then the evidence, the facts found in your account: the groups that allow these APIs, the person token that is not required, and the owner column, customer_id, with how sure the report is. At the end, How to fix it says what to change."
        },
        {
            t: 479,
            text: "The buttons below make the change for you, and the one with the star is the fix the report suggests."
        },
        {
            t: 485,
            title: "Fix it",
            text: "Now, the fixes. Every fix goes through the same routes as the admin panel, with the same checks, the TypeScript compile, and Git sync. And right after each fix, the account is scanned again, so you see the result at once."
        },
        {
            t: 501,
            title: "Fix: narrow a group",
            text: "We start with the first critical finding. The group Default reaches every instance, database, table, and API. A group is the list of what its API users may call. This one has a single switch that opens everything. Even a table you add next month is open to it at once, for reads, bulk updates, and deletes. The fix offers two ways. Freeze turns what the group reaches today into exact grants, then turns the switch off: nothing added later gets in."
        },
        {
            t: 532,
            text: "Turn the flag off only keeps the grants the group already has. Default has none, and the customer app has its own group, so Default needs no data at all. We turn the flag off. Apply, and the scan runs again. Several findings are fixed at once, and the score goes up. The other switches of Default"
        },
        {
            t: 552,
            title: "Fix: system APIs",
            text: "go the same way. Default also reaches every system API. System APIs are the tools of API Maker itself, and two of them are very powerful. Execute plain query runs any SQL or MongoDB command on your database. Get secret keys returns the keys of your secrets. An app should never call them directly. This switch can not be turned into grants, so the fix turns it off. Apply, and the score goes up."
        },
        {
            t: 581,
            text: "Next, the Back office group names these two system APIs one by one. Revoke these system APIs lists them with checkboxes, and the group keeps every other grant. Apply, and the score goes up again. If the back office really needs such a query, write it in a custom API. There, your code decides what is allowed."
        },
        {
            t: 607,
            title: "Fix: skip with a reason",
            text: "Not every finding is a mistake. Countries is public on purpose: the app shows the list of countries before anybody signs in, and it holds no private data. So we skip this finding. Skip asks why it is fine. The reason is kept with the report, and goes to Git with it, so your team knows who decided what, and why. The finding leaves the score, and the score goes up."
        },
        {
            t: 631,
            text: "The Skipped tab keeps every skipped finding, with the reason, who skipped it, and when. Open it again, and it comes back, with its points. We skip it once more, and move on."
        },
        {
            t: 648,
            title: "Fix: person token",
            text: "Now the row gate, the most important part. Here is the finding we just saw: orders belongs to persons, but its APIs need no person token. Without a person token, API Maker does not know which customer is calling, so it can not limit the rows. Require a person token writes the settings of orders: every API of orders now needs a token of app_login, the login of the customers."
        },
        {
            t: 675,
            text: "Apply it. From now on, a call to orders needs two tokens: one for the app, and one for the person. The scan now tells the next truth: a person is known, but nothing limits the rows to their own. That is critical, so the score goes down. This is expected: the report counts the risk that is left, not the work you did. How it is exploited even shows the requests: with any valid person token, the first one reads every order, and the second one reads the order of somebody else, by its id."
        },
        {
            t: 710,
            title: "Fix: row scoping hook",
            text: "To limit the rows, the hook needs two things: the owner of each row, and the customer behind the token. The evidence shows a gap: the token of app_login carries the email and the id, but not customer_id. One click adds customer_id to the token of the provider. From their next sign in, customers get it in their token. Then, add a row scoping pre-hook. A pre-hook is code that runs before every API of a table."
        },
        {
            t: 740,
            text: "On its Settings tab, the report has already picked the owner column, customer_id, and the field of the token to compare it with. The safe behaviours are on. The Code tab holds the hook it wrote for you. You can read it, and change it, before you save it. Apply, and the score climbs. What does this hook do? It follows five simple rules. One: calls from your own custom APIs and schedulers pass through, because they have their own rules."
        },
        {
            t: 770,
            text: "Two: no person means no rows. Without a person token, the call stops with an error. Three: the owner filter is joined to the filter of the caller with $and, so both must match. It never replaces it, so a caller can never widen the rows. Four: every write is stamped with the owner, so a person can not save an order for somebody else. Five: aggregate and distinct are refused, because they could count the rows of other people."
        },
        {
            t: 800,
            text: "When in doubt, the hook says no. Let us try again. Diya signs in to the customer app. With the token of the app, and her own token, she asks for orders. Now the answer holds her two orders, and nothing else. And if she asks for the orders of Kabir, she gets no rows."
        },
        {
            t: 821,
            title: "Fix: a hook switched off",
            text: "The next finding is about a hook that already exists. Support tickets has a hook, Only my tickets, but it is switched off. The report has already looked at its code. It filters get all and the get by id APIs, but not query, count, or the bulk APIs. It does not stamp the owner on writes, and it does not refuse aggregate. And it joins the filters with an object spread, so the filter of the caller can replace the owner."
        },
        {
            t: 849,
            text: "Let us switch it on anyway. And the score goes down! Why? The hook is active now, so its gaps are real now. The report grades what the code does, not its name or its comments. This is how a hook that looks right gets caught, whether a person or an AI assistant wrote it. So let us look at what is still open on support tickets. The new finding lists the APIs that this hook leaves open."
        },
        {
            t: 878,
            text: "It offers two fixes: rewrite the hook, or replace it. Replace with a hook covering every API puts the generated hook in its place, the same kind as the one of orders. Apply, and the score climbs again."
        },
        {
            t: 893,
            title: "Fixes that are yours",
            text: "Some fixes need a decision of your own, so they have no button. For example, the provider app_login has no groups column. So every customer gets the same groups as the app, and roles can not differ from one person to another. The fix is a new column in your users table. The link opens the page of the provider in a new tab, so the report stays where it is."
        },
        {
            t: 918,
            title: "The score",
            text: "Let us look back. The trend of the score tells the whole story. It was zero at the first scan. It went up with every switch, grant, and token that we fixed. It went down once, when the old hook of support tickets was switched on and graded. It went up again with the generated hooks, and it reached grade A once the last switches of Default were off."
        },
        {
            t: 940,
            title: "Export and print",
            text: "You may also need the report outside the panel, for a review or an audit. The download menu prints it, with or without the skipped findings. It also downloads report.md, report.yaml, or report.json. Click Print, then Save as PDF in the dialog of the browser. Page one is the summary: the score, the findings by severity, what to fix first, and what was scanned. Then every finding follows, with its evidence and its fix."
        },
        {
            t: 972,
            text: "The Markdown file has the same content, ready for a ticket or a pull request."
        },
        {
            t: 977,
            title: "Automatic scans",
            text: "You do not have to remember to scan. While a local client is connected, the report stays fresh by itself. When a scan is due, API Maker first makes a quick check: one count and one date for each kind of item, to see if anything changed. Only a change starts a scan, and only a different report is saved. The new report reaches your disk through the local client."
        },
        {
            t: 1001,
            text: "Committing it is still your choice, on the Git page. The next scan is due a hundred times the length of the last one later, between one and thirty minutes."
        },
        {
            t: 1011,
            title: "Git and AI",
            text: "In your repository, the report is a folder of four files: report.md, report.yaml, actions.yaml with every skip and its reason, and a README for people and AI assistants. It says: this folder is read only. Work on the findings, not on the report, and respect the skips. So an AI assistant can read report.md, fix the hook in its own file, and the next scan checks its work. API Maker reads only one thing back from this folder: the skipped findings."
        },
        {
            t: 1046,
            title: "Best practices",
            text: "Here are the best practices. Keep the local client connected, so every change is scanned. In production, never give a group a switch that reaches everything: use exact grants. Ask for a person token on every table that belongs to people, and add the generated row scoping hook. Skip a finding only with a reason that holds. And keep the report in Git, next to your code."
        },
        {
            t: 1073,
            title: "Recap",
            text: "That was the APIs Security Report. One scan gives one score. Every finding comes with its proof. Most fixes take one click, through the same routes as the panel. You get a PDF for the review, and the report in Git for your AI assistants. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
