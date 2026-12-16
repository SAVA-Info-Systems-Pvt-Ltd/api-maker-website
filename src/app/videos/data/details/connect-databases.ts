// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "Keep connection strings in the default secret, never in your code",
        "Add an instance per database server, tested before it is saved (TiDB and Percona connect as MySQL)",
        "Browse databases and tables, and write a schema for every table in one click",
        "Call the generated APIs of six engines from one page",
        "Compact a MongoDB database, or every database of an instance at once",
        "What happens when an instance is cloned, made inactive or deleted"
    ],
    chapters: [
        {
            t: 0,
            title: "Intro"
        },
        {
            t: 16,
            title: "Six databases, the usual way"
        },
        {
            t: 60,
            title: "The default secret"
        },
        {
            t: 105,
            title: "An instance added and tested"
        },
        {
            t: 143,
            title: "Databases and tables"
        },
        {
            t: 154,
            title: "Schemas for every table"
        },
        {
            t: 168,
            title: "The APIs that appear"
        },
        {
            t: 213,
            title: "Made here too"
        },
        {
            t: 297,
            title: "The life of an instance"
        },
        {
            t: 325,
            title: "Good to know"
        },
        {
            t: 351,
            title: "Built on standards"
        },
        {
            t: 367,
            title: "Recap"
        }
    ],
    tags: [
        "connect database to REST API",
        "MongoDB REST API",
        "MySQL REST API",
        "PostgreSQL REST API",
        "SQL Server REST API",
        "Oracle REST API",
        "MariaDB REST API",
        "database to API without code",
        "multiple databases one backend"
    ],
    transcript: [
        {
            t: 0,
            title: "Intro",
            text: "Six databases: MongoDB, MySQL, MariaDB, PostgreSQL, SQL Server, and Oracle. All of them connect to one backend, and every table gets APIs. In this video, we add the warehouse database of Calm Home, live."
        },
        {
            t: 17,
            title: "Six databases, the usual way",
            text: "Six databases usually mean a lot of work. Six drivers, six connection pools, and six URL formats. Passwords in .env files, and too often in Git. And the same CRUD code, written again for each table. With API Maker, you fill one form for each database server. Its connection string stays in the default secret, on the server. And every table gets its APIs, with no code at all. In this video: the default secret, a new instance, added and tested, its databases and tables, schemas for every table at once, the APIs you get, and how to manage an instance."
        },
        {
            t: 60,
            title: "The default secret",
            text: "First, the passwords. Open Security, then Secret Management. The secret named Default holds what must never go to Git. Under connectionString, there is one key for each database type: mongodb, mysql, mariadb, sqlServer, postgresql, and oracle. Each one has its username and password. The values stay on the server, encrypted. Here, they are blurred. We do not need to change anything. An instance never keeps a connection string itself. It only names a key of the secret, and only that name goes to Git."
        },
        {
            t: 98,
            text: "Each server reads the real value from its own secret. So the same instance works on every environment."
        },
        {
            t: 105,
            title: "An instance added and tested",
            text: "Now we add a database. Open APIs and Logic, then Instance API. Click Add New. There are six tiles for eight databases. TiDB and Percona XtraDB connect like MySQL. Pick the SQL Server tile. The key sqlServer of the secret is picked for you, and the form shows what its value looks like. The name, sqlserver, becomes part of every API address. Click Test Instance. It is connected. Click Save Instance."
        },
        {
            t: 139,
            text: "It tests again, and then saves."
        },
        {
            t: 144,
            title: "Databases and tables",
            text: "The new instance lists the databases of the server, with their size. Open warehouse. It has three tables: inventory, shipments, and warehouses."
        },
        {
            t: 156,
            title: "Schemas for every table",
            text: "Bulk Schema Creation lists the tables that have no schema yet. Select all three. Click Generate Schemas. Each schema is made from what the table holds today."
        },
        {
            t: 169,
            title: "The APIs that appear",
            text: "Open dbo.inventory. It has one hundred and forty four rows and one index, and its APIs are already there. There are twenty eight. Fourteen SCHEMA APIs check every value with the schema. Fourteen GEN APIs go straight to the table. A MongoDB collection gets seventeen of each. We wrote nothing. Every database type looks the same here. MongoDB, with the catalog database and its collections. PostgreSQL, with crm. Its table names start with their schema name, public."
        },
        {
            t: 206,
            text: "Oracle, with HR, and names in capital letters. One page, one way of working, six databases."
        },
        {
            t: 214,
            title: "Made here too",
            text: "You can also make a new database from this page. Click Add New Database, and type its name. You see the statement made for its database type, before it runs. Save it. To add its tables, there is a designer, with their schemas. One more tool, for MongoDB. Open the catalog database, and click Compact Database. You see every collection, with its documents and its storage. You also see the space MongoDB still keeps from removed documents."
        },
        {
            t: 245,
            text: "This is called reusable space. Here, old review drafts were removed. Click Compact. It asks first. Click Yes. Each collection is rewritten on its own, and one failure never stops the others. Space Freed shows how much space came back. No shell, and no command to type for each collection. You can also compact a whole instance at once. Pick the instance mongodb, open More Actions, and click Compact Instance."
        },
        {
            t: 276,
            text: "It lists every database of the instance. Here, catalog, and shop_events, where old page views were removed. admin, config, and local are MongoDB's own databases, so they are left alone. Click Compact, then Yes. You see what each database gave back, and the total."
        },
        {
            t: 297,
            title: "The life of an instance",
            text: "Now, how to manage an instance. Open More Actions, and click Clone. We get sqlserver-clone. On the clone, click Make Inactive. Its APIs stop until it is active again. Show All brings it back in the list, in grey. Then click Permanently Delete. Its schemas, hooks, and settings in API Maker are removed. The data in the database is not touched."
        },
        {
            t: 326,
            title: "Good to know",
            text: "Good to know. The APIs of an inactive instance answer four hundred, as if it did not exist. When you rename an instance, every link to it is updated: hooks, groups, settings, and logs. Oracle needs two more keys, the username and the password, and one privilege. And any text key of the secret works. connectionString is only the usual name."
        },
        {
            t: 351,
            title: "Built on standards",
            text: "No password is in code or in Git, only the name of a key. Every database type gets the same API shape and the same errors. So when an AI assistant connects a database for you, it cannot leak a password into your code."
        },
        {
            t: 367,
            title: "Recap",
            text: "To sum up. Connection strings stay in the default secret, on the server. You add one instance for each database server, and test it before you save. You make schemas for every table in one click. And every table gets its APIs, on six database types. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
