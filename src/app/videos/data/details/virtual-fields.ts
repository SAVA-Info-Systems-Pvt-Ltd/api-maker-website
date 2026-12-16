// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "A virtual field, declared in the schema",
        "A customer and their orders, with isMultiple",
        "Three databases, one answer",
        "Products and their stock in SQL Server",
        "find, sort, limit, select and nesting on every level",
        "Two rules to keep, and how it runs in chunks"
    ],
    chapters: [
        {
            t: 0,
            title: "Intro"
        },
        {
            t: 16,
            title: "The other side of a relation"
        },
        {
            t: 57,
            title: "The declaration"
        },
        {
            t: 93,
            title: "A customer and their orders"
        },
        {
            t: 113,
            title: "Three databases, one answer"
        },
        {
            t: 134,
            title: "Products and their stock"
        },
        {
            t: 154,
            title: "Shape and nest"
        },
        {
            t: 182,
            title: "The rules"
        },
        {
            t: 241,
            title: "Writes and code"
        },
        {
            t: 264,
            title: "Built on standards"
        },
        {
            t: 279,
            title: "Recap"
        }
    ],
    tags: [
        "virtual fields",
        "one to many relation",
        "reverse relation API",
        "populate one to many",
        "cross database join",
        "MongoDB virtuals"
    ],
    transcript: [
        {
            t: 0,
            title: "Intro",
            text: "Deep fills an ID with the row it points to. A virtual field goes the other way. It brings the rows of another table that point back here, like the orders of a customer. One call does it, even from another database."
        },
        {
            t: 16,
            title: "The other side of a relation",
            text: "The other side of a relation is usually extra work. You make a second query for every parent, or a GROUP BY, and then you group the rows again in code. You need a glue service when the children are in another database. And every caller writes the same lookup again. With API Maker, one property in the schema names the children. Deep fills it, with one query for up to a thousand parents, across any two databases."
        },
        {
            t: 44,
            text: "And every caller uses the same name. In this video: how to declare it, a customer with their orders, three databases in one answer, products with their stock, shaping and nesting, and the rules to know."
        },
        {
            t: 59,
            title: "The declaration",
            text: "In Instance API, pick postgres, then crm, then customers, and open its schema. The last properties are virtual fields: orders, reviews, and tickets. No column holds them. s_columnVirtualLinker names the column of this table, the ID. And t_columnVirtualLinker names the column of the other table that holds it, customer_id. Instance, database, and table name the other table. The orders are in MySQL."
        },
        {
            t: 94,
            title: "A customer and their orders",
            text: "Now in API Testing, we use Query for get data on customers. We ask for customer thirty five, and in deep, for orders, with isMultiple true to get a list. Send. We get Gabriel Souza, with three orders from MySQL, even though a customer row has no column for them."
        },
        {
            t: 115,
            title: "Three databases, one answer",
            text: "Now three virtual fields at once. The reviews are in MongoDB. The support tickets are in the same PostgreSQL database. Send. One answer has orders from MySQL, reviews from MongoDB, and tickets from PostgreSQL. Three databases, one call, and no code."
        },
        {
            t: 134,
            title: "Products and their stock",
            text: "It works from any database to any other. Here are two products in MongoDB, with warehouse_stock, sorted by warehouse. Send. Each product gets one row for each warehouse, from SQL Server. The Aurora desk lamp has twenty eight in the first warehouse, and fifty four in the second."
        },
        {
            t: 154,
            title: "Shape and nest",
            text: "An item of a virtual field takes the keys of a query. We ask for three gold customers. On their orders, we want the delivered ones, sorted by total, one each. And inside each order, its lines, because items is a virtual field of orders. Send. Each customer comes with their biggest delivered order, and its lines. Jonas has no delivered order, so the field is not there."
        },
        {
            t: 182,
            title: "The rules",
            text: "There are two rules. First, the select of the item must keep the linker, customer_id. Without it, nothing can be matched, and no orders come back, with no error. Second, a virtual field is not a column, so you cannot filter on it. A find on orders dot status is refused, with a four hundred that names the field. To filter by a linked table, filter the table that holds the link."
        },
        {
            t: 210,
            text: "How does it run? API Maker reads the parents, collects their IDs, and asks the other table once for every thousand parents, with an IN list. Then it gives each parent its rows. A limit applies to each list after the read. With fetchingTechnique one_by_one, it asks once for each parent instead, and the database applies skip and limit. That is better when each parent has thousands of children. The size of a chunk is a setting too."
        },
        {
            t: 242,
            title: "Writes and code",
            text: "The same names work for writes. Master save takes the orders of a customer under orders, and saves them in MySQL. From code, g.sys.db takes the same deep, with types, in eight languages. And the other table is read through its own query API, with the access of the caller, like every deep."
        },
        {
            t: 265,
            title: "Built on standards",
            text: "A relation is written once, in the schema, which lives in Git. Every caller, and every AI assistant, uses the same name, so the code looks the same everywhere. And the answer has the same shape on every database."
        },
        {
            t: 280,
            title: "Recap",
            text: "To sum up. A virtual field names the rows that point back. Deep with isMultiple fills it, across databases. Find, sort, limit, select, and nesting work on every level. Keep the linker in the select, and filter on the side that holds the link. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
