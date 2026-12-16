// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "Why an app is an API user with a small group",
        "The token of the app from a public custom API: no password in the page",
        "Pages of results: select, sort, limit, skip and getTotalCount",
        "A person token with an auth provider, and the row scope of their data",
        "Refresh an expired token on a 401, for every call",
        "Show the errors of an answer under their fields",
        "CORS preflight, Allowed Origins, and why servers and phones are not concerned",
        "TypeScript types from Generated Interfaces, a file upload with FormData, live data over a WebSocket",
        "The same call in Swift and Kotlin, from the Integrations tab"
    ],
    chapters: [
        {
            t: 0,
            title: "Intro"
        },
        {
            t: 18,
            title: "An app and its backend, the usual way"
        },
        {
            t: 68,
            title: "The shop"
        },
        {
            t: 95,
            title: "The app is an API user"
        },
        {
            t: 132,
            title: "The token of the app"
        },
        {
            t: 162,
            title: "Pages of products"
        },
        {
            t: 202,
            title: "A customer signs in"
        },
        {
            t: 225,
            title: "A token that expires"
        },
        {
            t: 246,
            title: "Errors under their fields"
        },
        {
            t: 278,
            title: "Origins"
        },
        {
            t: 333,
            title: "Types, files and live data"
        },
        {
            t: 375,
            title: "From a phone"
        },
        {
            t: 414,
            title: "Good habits"
        },
        {
            t: 441,
            title: "Recap"
        }
    ],
    tags: [
        "REST API frontend",
        "fetch API token",
        "CORS",
        "JWT refresh token",
        "mobile app backend",
        "pagination API",
        "API error handling",
        "TypeScript API types"
    ],
    transcript: [
        {
            t: 0,
            title: "Intro",
            text: "Your APIs can be called from a web page, and from a phone. Here is the web shop of Calm Home, in plain JavaScript. You see the token of the app, pages of products, a customer who signs in, a token that expires, errors under their fields, and the sites that are allowed to call."
        },
        {
            t: 18,
            title: "An app and its backend, the usual way",
            text: "An app usually waits for its backend. An endpoint is written for every screen. Tokens are signed, checked, and refreshed by hand. CORS is set up in every service. The error format changes from one endpoint to the next. And types are copied into the frontend by hand. With API Maker, the APIs are there as soon as the tables are. One token API gives and refreshes every token. Every answer has the same shape."
        },
        {
            t: 48,
            text: "And the types come from the schemas. In this video: an API user for the app, its token, pages of products, a customer who signs in, a token that expires, errors under their fields, allowed origins, types, files, and live data, and the same calls from a phone."
        },
        {
            t: 69,
            title: "The shop",
            text: "The shop is one HTML page, on its own address. It has no framework and no build, only fetch. It calls API Maker, on another address. It reads the products of MongoDB, the orders of MySQL, and the custom API Cart Quote. At the bottom of the page, you see every call it makes: its address, the tokens it carries, and its status."
        },
        {
            t: 96,
            title: "The app is an API user",
            text: "An app calls API Maker as an API user. Open API User Permissions. Here is Shop app, with the user name shop_app. Its password is a key of the default secret, and it has one group. Open Security, then API Group Permissions, and the group Shop app. It has two instances, two databases, and two tables. On products, it has one API: Get all. And it has one custom API: Cart Quote."
        },
        {
            t: 128,
            text: "Shop Token, below it, is public, so it needs no group."
        },
        {
            t: 132,
            title: "The token of the app",
            text: "A web page cannot keep a secret, because anyone can read what it holds. So the password of the app stays on the server. Shop Token is a public custom API. It reads the password from the secret, and asks for a token of shop_app. Here it lasts forty five seconds, so we can see it expire. By default, it lasts three days. The page calls Shop Token once, then sends the token in x-am-authorization, on every call."
        },
        {
            t: 162,
            title: "Pages of products",
            text: "The page opens. Its first call is Shop Token. It gets two hundred, and the token of the app. Then it gets the first page of products, with that token: six of thirty six. Click Next, for the second page. A page of products is one GET, with its query. select asks for the name, the price, and the category, and the id comes with them. sort orders them by name."
        },
        {
            t: 189,
            text: "limit gives six rows, and skip jumps over the rows of the pages before. With getTotalCount, the answer brings totalCount, thirty six, next to the rows. So there are six pages."
        },
        {
            t: 202,
            title: "A customer signs in",
            text: "Now a customer. Kabir types his email, and his password. He signs in. The token API, with the name of the auth provider customer_login, checks them, and gives the token of the person. Then the page reads his orders, with both tokens. The row scope keeps only his, and a post-hook writes their status in words."
        },
        {
            t: 226,
            title: "A token that expires",
            text: "Forty five seconds later, the token of the app has expired. Next gets four hundred and one. The page sends its refresh token to the token API, and gets a new token. It calls again, and gets two hundred. The customer sees nothing. One function of the page does this, for every call."
        },
        {
            t: 247,
            title: "Errors under their fields",
            text: "The cart is priced by Cart Quote. Try a quantity of zero, and an email without its domain. Get the price. We get four hundred, with every error in one answer, each with its field: email, and items dot quantity. The page puts each message under the input of its field. Now two lamps, the right email, a coupon, and get the price. We get the subtotal, the discount, the shipping, and the total."
        },
        {
            t: 278,
            title: "Origins",
            text: "The page and API Maker are on two addresses. For the browser, these are two origins. Before a call that carries a token header, the browser asks first, with OPTIONS. API Maker answers: any origin, these methods, and the headers asked for. So the calls go through, from any site, and the tokens decide what each one can do. To let only your own sites call, open Operations, then Sandbox Settings, and Allowed Origins."
        },
        {
            t: 309,
            text: "Click Add New, type the address of the shop in production, and Save. From then on, a page on any other address gets four hundred and three, before anything runs. Like this page, here. A server or a phone app sends no origin, so the list does not apply to them. It keeps the pages of other sites away from your APIs."
        },
        {
            t: 333,
            title: "Types, files and live data",
            text: "In a TypeScript app, the types come from the schemas too. Generated Interfaces has an interface for every table, and IProducts for the products of the catalog. Download the file, and save it in the app with the extension d.ts. Pick the fields that the page selects, and the compiler checks every row the page reads. A file works the same way: a FormData with a field named files, sent with fetch."
        },
        {
            t: 359,
            text: "Set no content type. The browser writes it, with its boundary. Import Stock checks the file before its code runs. A PDF gets four hundred. And live data is one WebSocket on the port of the APIs, with the same two tokens."
        },
        {
            t: 376,
            title: "From a phone",
            text: "A phone app makes the same calls, with the same tokens. In API Testing, pick the instance mongodb, the database catalog, the table products, and Get all. The Integrations tab writes this call in your language. It knows dozens of languages and libraries. For iOS, pick Swift, with URLSession. And for Android, pick Kotlin, with OkHttp. The real token goes where the word token is."
        },
        {
            t: 414,
            title: "Good habits",
            text: "Here are good habits, for every app. The password of an API user stays in the secret, never in an app. A public custom API hands out its token. Use one API user for each app, with a group as small as its screens. What belongs to a person needs the token of that person, and a row scope. Put your own sites in Allowed Origins. And put HTTPS in front of the server."
        },
        {
            t: 442,
            title: "Recap",
            text: "To sum up. An app is an API user, with a small group. Its token comes from a public custom API, so the password stays in the secret. Pages use select, sort, limit, skip, and the total. A person signs in for their own token. A four hundred and one is answered with the refresh token. Every error comes with its field. And Allowed Origins lists your sites. API Maker."
        },
        {
            t: 472,
            text: "Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
