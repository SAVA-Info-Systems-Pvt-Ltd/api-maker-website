// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "The APIs of a table: 17 on MongoDB, 14 on SQL",
        "SCHEMA APIs read the schema, GEN APIs leave it out",
        "One envelope for every answer, success or error",
        "The same calls from any client, with curl",
        "Swagger docs for each application"
    ],
    chapters: [
        {
            t: 0,
            title: "Intro"
        },
        {
            t: 19,
            title: "APIs, the usual way"
        },
        {
            t: 61,
            title: "The APIs of a table"
        },
        {
            t: 98,
            title: "SCHEMA and GEN"
        },
        {
            t: 121,
            title: "One envelope"
        },
        {
            t: 153,
            title: "The same call, schemaless"
        },
        {
            t: 170,
            title: "An error"
        },
        {
            t: 197,
            title: "From any client"
        },
        {
            t: 214,
            title: "Swagger docs"
        },
        {
            t: 244,
            title: "Good to know"
        },
        {
            t: 268,
            title: "Built on standards"
        },
        {
            t: 282,
            title: "Recap"
        }
    ],
    tags: [
        "auto generated REST API",
        "REST API from database",
        "CRUD API without code",
        "Swagger docs",
        "OpenAPI",
        "MongoDB REST API",
        "SQL REST API",
        "API response format"
    ],
    transcript: [
        {
            t: 0,
            title: "Intro",
            text: "In API Maker, every table gets APIs, with no code. A MongoDB collection gets seventeen operations, and a SQL table gets fourteen. They come in two families, and they all answer in one shape. In this video, we tour them from the panel, from a terminal, and from Swagger."
        },
        {
            t: 20,
            title: "APIs, the usual way",
            text: "Usually, an API for a table means a lot of code. A controller, a service, and a repository, for every table. Each team shapes its answers in its own way. And someone writes the API docs by hand, late, and they get old. With API Maker, every operation of every table is already there. Every API answers in the same shape. And the Swagger docs are made from what each application is allowed to call."
        },
        {
            t: 50,
            text: "In this video: the APIs of a table, the SCHEMA and GEN families, one answer shape, an error, a call from a terminal, and Swagger docs for one application."
        },
        {
            t: 63,
            title: "The APIs of a table",
            text: "Open Instance API. Pick mongodb, then catalog, then products. It has thirty four APIs. There are seventeen operations under SCHEMA: get all, get by ID, save, update, master save, count, distinct, aggregate, and more. And the same seventeen are under GEN. On SQL, in crm, the customers table has twenty eight, fourteen of each. Replace by ID, array operations, and aggregate are only for MongoDB."
        },
        {
            t: 99,
            title: "SCHEMA and GEN",
            text: "A SCHEMA API reads the schema of the table. It changes values to the right type, checks the rules, and follows the relations. A GEN API does not use the schema. What you send is what the database gets. They have the same operations and the same addresses, under slash api slash schema, or slash api slash gen."
        },
        {
            t: 122,
            title: "One envelope",
            text: "Let us call one. Open API Testing, pick products, and the SCHEMA API Get all. In find, we ask for a price of thirty five, written as text. In select, we ask for the name and the price. Send. Two products come back. The schema changed the text into a number. Around them is the answer shape: success, statusCode, and data."
        },
        {
            t: 155,
            title: "The same call, schemaless",
            text: "Now the same call on the GEN API Get all, with the same find. Send. Nothing comes back. The text stays text, and no price is saved as text. It is the same answer shape, with empty data."
        },
        {
            t: 172,
            title: "An error",
            text: "Now another database, PostgreSQL, and the customers table. We make a mistake: an ID which is not a number. The answer is four hundred. success is false, and errors has one entry for each problem, with its type, its field, and its message."
        },
        {
            t: 197,
            title: "From any client",
            text: "Any client can make the same call. It needs the address, and the token of an API user, in x-am-authorization. From a terminal, we get the same answer shape. Without the token, the answer is four hundred and one, again in the same shape."
        },
        {
            t: 214,
            title: "Swagger docs",
            text: "Now, API docs for one application. Open API User Permissions. Pick Support Desk and click Edit. Turn on Enable Swagger Docs, and make a random token. It becomes the end of an address only you know. Click Update. Now open Swagger UI, with that address, and click Explore. It shows exactly the three APIs its group allows. Get by ID is there, with its ID, ready to try."
        },
        {
            t: 245,
            title: "Good to know",
            text: "Good to know. Custom APIs and system APIs answer in the same shape. The status is also in the body: two hundred, two hundred and one for a save, four hundred, four oh one, four oh three, and five hundred. Groups decide which application can call which API. And the Swagger docs follow the groups. Change a group, and the docs change."
        },
        {
            t: 268,
            title: "Built on standards",
            text: "One answer shape, for every API of every table. Errors field by field, the same on every database. So a client, written by you or by an AI assistant, handles every API the same way."
        },
        {
            t: 282,
            title: "Recap",
            text: "To sum up. Every operation of every table, with no code. SCHEMA APIs read the schema, and GEN APIs do not. One answer shape, for success and for errors. Swagger docs for each application. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
