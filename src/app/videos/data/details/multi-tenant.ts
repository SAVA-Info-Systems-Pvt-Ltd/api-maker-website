// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "Where the tenants are: a table, named by the secret",
        "A multi-tenant instance",
        "One structure, many databases",
        "The same URL for two tenants: path or header",
        "Suspended tenants, refused",
        "Each tenant stays apart: person tokens, live events, tenant names",
        "A tenant that moves, found again by every server"
    ],
    chapters: [
        {
            t: 0,
            title: "Intro"
        },
        {
            t: 17,
            title: "Multi-tenant, the usual way"
        },
        {
            t: 71,
            title: "Where the tenants are"
        },
        {
            t: 107,
            title: "A multi-tenant instance"
        },
        {
            t: 176,
            title: "The same URL for two tenants"
        },
        {
            t: 208,
            title: "Path, header, or suspended"
        },
        {
            t: 243,
            title: "Each tenant stays apart"
        },
        {
            t: 279,
            title: "A tenant which moves"
        },
        {
            t: 315,
            title: "Good to know"
        },
        {
            t: 336,
            title: "Built on standards"
        },
        {
            t: 356,
            title: "Recap"
        }
    ],
    tags: [
        "multi tenant",
        "SaaS backend",
        "database per tenant",
        "multi tenancy API",
        "tenant isolation",
        "B2B SaaS architecture"
    ],
    transcript: [
        {
            t: 0,
            title: "Intro",
            text: "Calm Home for Business serves interior studios. Each studio wants its data in a database of its own, and nobody wants a server for each studio. In this video, one set of APIs serves every studio, and each studio keeps its own database."
        },
        {
            t: 17,
            title: "Multi-tenant, the usual way",
            text: "Serving many customers from one backend is usually hard. Some teams keep a branch of code, or a deployment, for each customer. Others share one database, with a tenant id in every table and every query. Then one forgotten filter shows a customer the data of another. API Maker takes another way. One instance serves every tenant, and each tenant has its own database. Each request names its tenant, in the path or in a header."
        },
        {
            t: 47,
            text: "And a new customer is just a new row, not a new deployment. Here is our plan. First, where the tenants are kept. Then, one instance for all of them. Next, the same address for two tenants, and the tenant in the path, in a header, or suspended. After that, how each tenant stays apart. And last, a tenant that moves to another server."
        },
        {
            t: 71,
            title: "Where the tenants are",
            text: "Our story is Calm Home for Business. Interior studios plan their projects on Calm Home. Each studio has its own PostgreSQL database, with the same table of projects. So how does API Maker find a studio? The studios are rows of one table, crm dot public dot studios. Each row has a username, a name, the connection string of its database, and an active flag. An entry of the default secret points to this table, and asks only for active studios."
        },
        {
            t: 103,
            text: "Pine Studio is suspended, so its active flag is false."
        },
        {
            t: 107,
            title: "A multi-tenant instance",
            text: "Now API Maker needs one instance that can reach every studio. Open Instance API, and click Add New. Pick PostgreSQL, name it studios, and set its connection. Pick the key of the PostgreSQL server in the secret. The panel shows key names, never their values. Below is the switch that matters. Turn on Is Multi Tenant Structure Instance, and pick the entry of the secret, multiTenant.studios. The hint shows how a request names its tenant."
        },
        {
            t: 139,
            text: "In the path, it is studios colon colon tenant. Or with the header x-am-tenant-username. Click Test. It is connected. Save it. Every studio has the same tables, so we describe them only once. Pick the instance studios. Its structure database, also named studios, holds the table that every studio has. Open Bulk Schema Creation. One schema is made, and it serves every studio at once. Now look at the tenants it offers: oakwood and linen."
        },
        {
            t: 173,
            text: "Pine is not here, because it is suspended."
        },
        {
            t: 176,
            title: "The same URL for two tenants",
            text: "Now let us call the same API for two studios. In API Testing, pick studios, the tenant oakwood, the database studios, projects, and Get all. Send. We get the three projects of Oakwood Interiors. Now pick the tenant linen. The database, the table, and the API stay picked. Send. We get the two projects of Linen and Loft. It is the same address, but another database answers."
        },
        {
            t: 208,
            title: "Path, header, or suspended",
            text: "An app calls these APIs over HTTP, so let us try them from a terminal. The tenant can be in the path: studios colon colon oakwood. Or in a header: x-am-tenant-username, set to linen. With no tenant, the structure database answers, with its template row. Pine is suspended, so it gets four hundred: unable to find a tenant named pine. Now we save a project for Oakwood, and ask PostgreSQL itself to count the rows."
        },
        {
            t: 239,
            text: "Oakwood has four projects now. The other studios are unchanged."
        },
        {
            t: 244,
            title: "Each tenant stays apart",
            text: "One set of APIs serves every studio, so each studio must see only its own data. API Maker checks the tenant at every step. A person who signs in to Oakwood gets a token made for Oakwood. With that token, a call for Linen is refused, and so is a call to the structure database. Live events follow the same rule. A screen of Oakwood hears the changes of Oakwood only, never the ones of Linen."
        },
        {
            t: 270,
            text: "And a tenant name must be a plain name. Two colons, or a star, are refused before any database is read."
        },
        {
            t: 280,
            title: "A tenant which moves",
            text: "Sometimes a studio moves to a new database server, and its row gets the new connection string. When you change that row through API Maker, every server reads it again by itself. When you change it in the database directly, API Maker cannot see it, so you tell it. In System APIs, pick Multi tenant instance updated. In its body, name the instance and the studio. Send. Every server connects again to that studio, and the answers kept for the instance are cleared."
        },
        {
            t: 315,
            title: "Good to know",
            text: "A few more things are good to know. Custom APIs read the tenant of the request in g.req.params.tenantUsername. The tenants table can be on any engine, and its connection strings can be encrypted with the secret. And to add a customer, you add a database and a row. There is no restart."
        },
        {
            t: 337,
            title: "Built on standards",
            text: "Each tenant has its own database. So the data is kept apart by design, not by a filter in every query. All of them share one set of APIs, schemas, hooks, and permissions. So code written by an AI assistant cannot forget a tenant id. There is none to forget."
        },
        {
            t: 356,
            title: "Recap",
            text: "To sum up. Tenants live in a table, named by the secret. One instance serves a database for each tenant. The tenant is in the path, or in a header. Suspended tenants are refused, and each tenant sees only its own data and events. When a tenant moves, every server finds it again. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
