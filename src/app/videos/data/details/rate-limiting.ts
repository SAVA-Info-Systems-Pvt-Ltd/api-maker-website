// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "Where the plans live: tables in your own database, made in one click",
        "Plans as rows: limits per API user, per API, sliding window or token bucket",
        "Rules: a partner on a plan until a date, a network blocked for an hour, apps allowed",
        "The answers: RateLimit headers, 429 with Retry-After, and Try it to see why",
        "One count for every server, the settings of one API, and g.sys.system.rateLimit in code",
        "The overview, the usage table for billing, and the settings behind Cloudflare"
    ],
    chapters: [
        {
            t: 0,
            title: "Intro"
        },
        {
            t: 11,
            title: "Why limits"
        },
        {
            t: 40,
            title: "Limits, the usual way"
        },
        {
            t: 86,
            title: "Where the plans live"
        },
        {
            t: 158,
            title: "The plans"
        },
        {
            t: 266,
            title: "Who is on which plan"
        },
        {
            t: 349,
            title: "The calls and their answers"
        },
        {
            t: 431,
            title: "One count for every server"
        },
        {
            t: 476,
            title: "Limits in your own code"
        },
        {
            t: 523,
            title: "Watching the limits"
        },
        {
            t: 580,
            title: "Behind Cloudflare"
        },
        {
            t: 629,
            title: "Good habits"
        },
        {
            t: 647,
            title: "Recap"
        }
    ],
    tags: [
        "rate limiting",
        "api rate limit",
        "rate limiter",
        "api quota",
        "usage plans",
        "429 too many requests",
        "retry-after",
        "token bucket",
        "sliding window",
        "distributed rate limiting",
        "redis rate limiter",
        "cloudflare",
        "api gateway",
        "throttling"
    ],
    transcript: [
        {
            t: 0,
            title: "Intro",
            text: "Rate Limiting. How often each caller may call your APIs : plans, quotas and blocks, kept in your own database, and counted once for every server."
        },
        {
            t: 11,
            title: "Why limits",
            text: "Calm Home sells home goods. Its storefront and its mobile app call its APIs. This month, two partner shops call them too, TrendNest and Homely, each with an API user of its own. Last night, a sync script of a partner went into a loop, and called the orders thousands of times a minute. The shop slowed down for every customer. So today, we learn to say how often each caller may call, and what happens when it calls once too often."
        },
        {
            t: 41,
            title: "Limits, the usual way",
            text: "Teams usually build this in pieces. A limit in the proxy, which only knows addresses. A counter on each server : with three servers, a caller gets three times its limit. Plans written in code, so a bigger plan for a customer means a deploy. And a 429 nobody can read. With API Maker, the plans are rows of tables in your own database, the servers add their counts together, each caller is counted as who it really is, and every answer says what is left, and when to come back."
        },
        {
            t: 74,
            text: "In this video : where the plans live, the plans, who is on which plan, the calls, and their answers, one count for every server, limits in your own code, watching the limits, and Cloudflare."
        },
        {
            t: 86,
            title: "Where the plans live",
            text: "Rate limits have a page of their own. On the dashboard, under Security : Rate Limits. The simplest start is one limit for everyone, with no table at all. Calm Home wants plans for its partners, so it keeps them in its own database. The first question is where the plans live. They are not hidden in a setting : they are rows of tables in one of your own databases, so your billing, your back office, or a line of SQL can change them."
        },
        {
            t: 115,
            text: "Calm Home keeps its orders and payments in MySQL, so in Settings we choose the instance mysql, and the database sales. Create tables shows the script for this kind of database. Here it is MySQL ; the page writes it for MongoDB, PostgreSQL, SQL Server, Oracle and MariaDB too. Three tables : the plans, the rules, and the usage. Run it runs the script through the table designer, so the migration recorder can keep it with your other changes."
        },
        {
            t: 147,
            text: "A caller with no plan of its own still needs one, so the default plan is standard. Rate limits on, and save. From now on, every server counts every call."
        },
        {
            t: 159,
            title: "The plans",
            text: "Before we write a plan, one idea. A plan is a few rows of the plans table, and each row is one limit : how many calls, in which window, for which APIs, and counted for whom. A call is counted by every limit of its plan whose APIs it is for. Limits, New plan. Its name : standard. Sixty calls, a minute. Counted for each API user, so each partner has a count of its own."
        },
        {
            t: 192,
            text: "It could also be the end user, the tenant, the address, a header, or a field of the body. For every API. The dialog reads the row back as a sentence, so you always see what you wrote. Under More options : how the calls are counted. A sliding window is the default : it looks back over the last minute, so there is no burst at the edge of a window."
        },
        {
            t: 217,
            text: "A fixed window counts each minute of the clock : the simplest. A token bucket lets a short burst through, then a steady rate. We keep the sliding window, and save. Exports are heavy : each one reads every order. So standard gets a second limit : two calls an hour, for each API user, only for the custom API orders-export. A note says why. Now a call of the export is counted by both limits of standard."
        },
        {
            t: 249,
            text: "Partners who pay get more. A second plan, partner-plus : six hundred calls a minute, for each API user, and under More options, a token bucket, with a burst of a hundred calls at once. Two plans, saved as rows of rate_limit_plans."
        },
        {
            t: 267,
            title: "Who is on which plan",
            text: "Now, who gets which plan? For each call, once API Maker knows who calls, it looks in this order. First, a rule which blocks the caller, or allows it everything. Then its plan : a rule for this caller, a column of your users table, or a group named like a plan. And at last, the default plan. The first place which says something decides. Homely paid for partner-plus until June."
        },
        {
            t: 295,
            text: "Callers, New rule. Who : an API user, homely. It gets a plan, partner-plus, until the first of June. After that day the rule matches nobody, and Homely is back on standard. A note, and save. A scraper is copying the catalog from one network. Block : an address, or a whole network, like this slash twenty-four. For an hour. A note, and save : every call from there is refused with a 403."
        },
        {
            t: 329,
            text: "Calm Home's own apps call with the API user default, and must never be limited. A new rule, for the API user default, which gets no limit at all. A rule can also give a caller its own limit, besides its plan. Three rules, and each one could just as well come from your own SQL."
        },
        {
            t: 350,
            title: "The calls and their answers",
            text: "Let's call the APIs the way TrendNest does. Its app gets a token with its API user. Then it searches the products : 200, and four headers tell the app about its limit : sixty a minute, what is left, when the window is full again, and the policy. Now the exports. The first one passes. The second one passes. The third one is refused, with a 429. Retry-After says when to come back, and the message names the rule, in words."
        },
        {
            t: 383,
            text: "And its other limit lost nothing : a call is checked against all of its limits first, then counted for all of them, or for none. Homely exports too. Its rule puts it on partner-plus, so the export limit of standard does not apply, and its token bucket takes the call. When a partner asks why a call was refused, Try it answers, without counting anything. The API, orders-export, and the caller, trendnest."
        },
        {
            t: 413,
            text: "Its plan is standard ; both limits are listed with what is left, and the export limit is full : the next call is refused. Reset its counts, say after the partner paid : the next call passes. And a call from the scraper's network is blocked by its rule."
        },
        {
            t: 431,
            title: "One count for every server",
            text: "API Maker often runs on several servers, in containers, with sandboxes and runners for your code. If each one counted alone, three servers would give a caller three times its limit. And if each call waited for a shared counter, every call would be slower. So each server counts in its own memory, and no call waits. Several times a second, the servers add their counts together in Redis. Here, a second server is up."
        },
        {
            t: 460,
            text: "TrendNest calls one server, then the other, and the calls left go down by one each time, whichever server answers. The plans and rules stay in the memory of every server, and a row changed through API Maker is told to every server at once."
        },
        {
            t: 477,
            title: "Limits in your own code",
            text: "Sometimes a limit belongs to one API. The settings code of an API can say rateLimit : skip, for a health check that nothing should limit, a cost, when one call is heavier than the others, or rules for this API alone. Calm Home's AI summary counts for five calls of the plan. Your code can limit itself too. The AI summary calls a paid AI service, so it allows ten summaries a minute for each partner."
        },
        {
            t: 505,
            text: "g.sys.system.rateLimit names a key, the calls, and the window. The runner asks Redis itself, in every language : TypeScript, Python, PHP, C#, Go, Rust, Java and Kotlin. Ten summaries pass, and the eleventh is refused."
        },
        {
            t: 523,
            title: "Watching the limits",
            text: "Limits are worth watching. The tab Activity shows the last hour, minute by minute : the calls which passed, and the calls refused. Below, the callers refused most, each with the rule that refused it. For billing, there is the usage. It is at the bottom of Activity. Once a minute, one server writes the totals of every caller into rate_limit_usage, in your database : the calls, the cost, and the refusals."
        },
        {
            t: 552,
            text: "Your invoices can read it with plain SQL. A few more settings. When your users sign in through an auth provider, their own row can carry their plan : name the column, and the columns of its end, of a block, or of limits of their own. If the tables can not be read, the servers keep what they read last, or use the limits for everyone. And how often your own SQL changes are read, the headers, and the usage."
        },
        {
            t: 580,
            title: "Behind Cloudflare",
            text: "Many installations sit behind Cloudflare. Then every call reaches the server from an address of Cloudflare, and a limit by address would count Cloudflare itself. Cloudflare writes the real address of the caller into a header, and API Maker believes that header only when the call comes from an address of Cloudflare. The root user sets this once, in Deployment Settings. Rate Limits and Cloudflare. First, a guard for every address, counted before the body of a call is even read."
        },
        {
            t: 612,
            text: "Behind Cloudflare. Only through Cloudflare, with a secret header that Cloudflare adds to every request, so nobody can go around it. Saving asks first, because every other way in closes at once. On the demo, we cancel, and discard."
        },
        {
            t: 629,
            title: "Good habits",
            text: "Keep the tables of limits away from your API users : the security report flags a group which may write them. Keep limits by address loose : a whole office can share one address. And count signed in callers by who they are : the user, the API user, or the tenant."
        },
        {
            t: 647,
            title: "Recap",
            text: "To sum up. The plans and rules are rows of your own database. Each caller is counted as who it is, in a sliding window, a fixed window, or a token bucket. The servers add their counts together, and every answer says what is left. Your APIs and your code can have limits of their own. And behind Cloudflare, the real address counts. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
