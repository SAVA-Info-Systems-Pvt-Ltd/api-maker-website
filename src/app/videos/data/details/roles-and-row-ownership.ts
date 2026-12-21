// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "Roles as groups",
        "Which APIs, then which rows",
        "A pre-hook on orders: the row scope",
        "$and, never a spread, and fail closed",
        "What g.req.auth holds",
        "A hook for one application, and the best practices"
    ],
    chapters: [
        {
            t: 0,
            title: "Intro"
        },
        {
            t: 12,
            title: "Authorization bugs, the usual way"
        },
        {
            t: 56,
            title: "Roles as groups"
        },
        {
            t: 83,
            title: "A customer who reads every order"
        },
        {
            t: 130,
            title: "The row scope"
        },
        {
            t: 198,
            title: "What g.req.auth holds"
        },
        {
            t: 221,
            title: "A hook for one application"
        },
        {
            t: 278,
            title: "The best practices"
        },
        {
            t: 317,
            title: "Built on standards"
        },
        {
            t: 335,
            title: "Recap"
        }
    ],
    tags: [
        "RBAC",
        "role based access control",
        "row level security",
        "data ownership",
        "authorization best practices",
        "multi user API security"
    ],
    transcript: [
        {
            t: 0,
            title: "Intro",
            text: "Groups decide which APIs a caller can use. The other half is which rows belong to them. In this video, the customers of Calm Home read their own orders, and nothing else."
        },
        {
            t: 13,
            title: "Authorization bugs, the usual way",
            text: "Here are the usual bugs. Someone changes an id in the address, and reads another person's order. An admin endpoint is left open. Roles are written as if statements in every handler. And code from an AI assistant forgets the check. With API Maker, a role is a set of groups. One hook limits every read of a table. A hook can target one application. And the Security Report reads the rules and the hooks."
        },
        {
            t: 44,
            text: "In this video: roles as groups, a customer who reads every order, the row scope, what g.req.auth holds, a hook for one application, and the best practices."
        },
        {
            t: 56,
            title: "Roles as groups",
            text: "A role screen is a list of checkboxes. In API Maker, each checkbox is a small group. The row of a person holds their groups, in a column that the auth provider names. A role is that list. A call passes when the groups of the application and the groups of the person both allow the API. To give someone a role, you update one column. They do not need to sign in again."
        },
        {
            t: 84,
            title: "A customer who reads every order",
            text: "The orders in MySQL ask for the token of a customer. Open API Testing. Pick MySQL, then sales, then orders, and Get all. We call as Diya, a customer. Send. We get the orders of customer twelve, of customer twenty five, all one hundred and eighty of them. Her token is valid, and her groups allow Get all. Groups decide which APIs. Which rows belong to her is the job of a pre-hook, on the table."
        },
        {
            t: 125,
            text: "So every API of the table is covered, today and tomorrow."
        },
        {
            t: 130,
            title: "The row scope",
            text: "Open Instance API. Pick MySQL, then sales. Open the pre-hooks of orders. Click Add Hook, name it Row scope - orders, and open its code. Calls made by your own code are trusted, so they pass. Next, it gets the customer behind the person token, from g.req.auth. If there is no customer, it answers four hundred and one. Their id is added to the filter with $and, never with a spread."
        },
        {
            t: 163,
            text: "So what the caller asks for is kept, and the owner is added on top. Any API that the hook does not limit is refused. It fails closed. Save it. Now the same call gives two orders, both hers, as customer two. Now we try a query. In its body, we ask for the orders of customer five. Send. We get nothing. Her id was added with $and, so no filter can widen what she reads."
        },
        {
            t: 199,
            title: "What g.req.auth holds",
            text: "Every hook and custom API gets the identities that API Maker already checked. authAMUser is the application, from x-am-authorization. authAMDB is the person: the row of customers they signed in with. There is nothing to parse and nothing to verify. And never send the password column back."
        },
        {
            t: 222,
            title: "A hook for one application",
            text: "A hook can also target one application. Open the post-hooks of orders, click Add Hook, and name it Status in words. Under Groups, pick Shop app. Now it runs only for API users in that group. Open the Code tab. It adds the status in words to each order, in g.res.output. Save it. In API Testing, pick the orders again, as Diya. Through the API user Default, the status stays a code: PAID."
        },
        {
            t: 269,
            text: "Through the shop app, the same orders say: Paid, being packed. Each application gets its own behaviour, with no if in the code."
        },
        {
            t: 279,
            title: "The best practices",
            text: "Here are the best practices. Keep token access by default. To share data publicly, use a small custom API. Use one API user for each application, small groups, and no broad flags. And lock down the group Default before production. Ask for a person token on every table that belongs to people, and add a row scope hook to it. Never open the users table through the generic APIs. Hash its passwords, and never select them."
        },
        {
            t: 309,
            text: "A four oh one means: sign in again. A four oh three means: a permission is missing."
        },
        {
            t: 317,
            title: "Built on standards",
            text: "Access lives in groups and hooks, not in handlers. The Security Report reads them, even hooks written by AI assistants. It flags a spread merge, a missing owner, or an API that slips past. And every rule is a file in Git, reviewed like code."
        },
        {
            t: 336,
            title: "Recap",
            text: "To sum up. A role is a set of groups. Groups say which APIs, and a pre-hook says which rows. Use $and, never a spread, and fail closed. g.req.auth holds the application and the person. And a hook can target one application. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
