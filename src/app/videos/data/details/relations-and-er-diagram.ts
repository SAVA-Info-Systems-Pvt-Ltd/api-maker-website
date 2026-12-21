// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "A relation, as a few typed keys in a schema",
        "Two typos, caught when the schema is saved",
        "What a relation is, and the APIs that follow it",
        "The relation at work, across engines",
        "The ER diagram of the whole account, and of one table with its links"
    ],
    chapters: [
        {
            t: 0,
            title: "Intro"
        },
        {
            t: 20,
            title: "Relations, the usual way"
        },
        {
            t: 61,
            title: "A relation, typed"
        },
        {
            t: 116,
            title: "What a relation is"
        },
        {
            t: 138,
            title: "The relation at work"
        },
        {
            t: 168,
            title: "The ER diagram"
        },
        {
            t: 217,
            title: "Good to know"
        },
        {
            t: 235,
            title: "Built on standards"
        },
        {
            t: 254,
            title: "Recap"
        }
    ],
    tags: [
        "database relations",
        "cross database relations",
        "ER diagram",
        "entity relationship diagram",
        "foreign key across databases",
        "schema relations"
    ],
    transcript: [
        {
            t: 0,
            title: "Intro",
            text: "Tables are often linked to each other. In API Maker, a few lines in a schema link two tables, even when they are in different databases. Deep populate, find and join, master save, and the ER diagram all follow these links. In this video, the shipments of the warehouse meet the orders of the shop."
        },
        {
            t: 21,
            title: "Relations, the usual way",
            text: "When data is spread over many databases, things get hard. You write joins in your application, call by call. Foreign keys stop at the edge of one database. And someone draws a diagram by hand, which is out of date a week later. With API Maker, a relation is a few keys in a schema, between any two databases. The server checks every name when you save. And the ER diagram is drawn from the schemas."
        },
        {
            t: 50,
            text: "In this video: a relation typed in a schema, two typing mistakes caught, the relation at work, the ER diagram of six databases, and one table with its links."
        },
        {
            t: 62,
            title: "A relation, typed",
            text: "Open Instance API. Pick sqlserver, then warehouse, then dbo.shipments, and open its schema. A shipment in SQL Server ships an order from MySQL. So under order_id, we type the instance mysql, the database, the table orders, and its column id. We make two typing mistakes, the way they happen in real life. Click Update. It is refused. order_id names a column, but no table, because tabel is not a valid key."
        },
        {
            t: 97,
            text: "We fix it to table. Click Update again. It is saved, with a warning: there is no schema for mysql, sale, orders. The database name is wrong. We fix it to sales. Click Update and Close. Now it is saved, with nothing to warn about."
        },
        {
            t: 117,
            title: "What a relation is",
            text: "So a relation is a few keys on a column. When the table is somewhere else, you give the instance and the database. Then you give the table and its column. Any column works: an ID, a SKU, or a coupon code. Inside one SQL database, the foreign keys became relations by themselves, when the schema was made."
        },
        {
            t: 139,
            title: "The relation at work",
            text: "Now let us see it work. Open API Testing, pick sqlserver, then warehouse, then dbo.shipments, and the API Get all. Ask for shipment one, and add deep on order_id. Send. We get the shipment from SQL Server, and inside it, its order from MySQL. One call, two databases."
        },
        {
            t: 169,
            title: "The ER diagram",
            text: "Now open Database, then ER Diagram. Tick the six instances: MongoDB, MySQL, MariaDB, PostgreSQL, SQL Server, and Oracle. Click Apply Selection. You see every table of the account, and every relation, across the databases. Hide the list for more room, click Auto-Arrange, and open the legend. It shows primary keys, foreign keys, and required fields. Now click the search box, and type shipments. Pick the table, and its relations light up."
        },
        {
            t: 205,
            text: "warehouse_id goes to the warehouses, in the same database. And there is order_id. Fit the view again, and the line of order_id reaches the orders, in MySQL."
        },
        {
            t: 217,
            title: "Good to know",
            text: "Good to know. Master save, deep populate, and find and join follow these relations. Virtual fields describe the other side, one to many. The diagram can be saved as PNG or SVG. And a relation is part of the schema, so it goes to Git with it."
        },
        {
            t: 235,
            title: "Built on standards",
            text: "The links between tables are in one place: the schema. Every API and the diagram read it. Every name is checked when you save. A key that does not exist is refused, and a table that is not there is reported. So a relation written by an AI assistant gets the same checks."
        },
        {
            t: 255,
            title: "Recap",
            text: "To sum up. A relation is a few keys in a schema, across databases. Its names are checked when you save. Deep populate and the other APIs follow it. And the ER diagram shows the whole account. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
