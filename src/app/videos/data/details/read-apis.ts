// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "One JSON query on MySQL, MongoDB and Oracle",
        "find with $in, $gte and the other MongoDB operators, on SQL too",
        "What each engine is really asked",
        "Count and distinct",
        "An aggregate on MongoDB",
        "A million rows, streamed"
    ],
    chapters: [
        {
            t: 0,
            title: "Intro"
        },
        {
            t: 19,
            title: "Reading data, the usual way"
        },
        {
            t: 58,
            title: "One query, three engines"
        },
        {
            t: 158,
            title: "Every operator"
        },
        {
            t: 256,
            title: "Count and distinct"
        },
        {
            t: 286,
            title: "Aggregate"
        },
        {
            t: 307,
            title: "Streamed"
        },
        {
            t: 326,
            title: "Good to know"
        },
        {
            t: 347,
            title: "Built on standards"
        },
        {
            t: 363,
            title: "Recap"
        }
    ],
    tags: [
        "MongoDB query on SQL",
        "REST API filtering",
        "JSON query API",
        "find sort limit",
        "aggregate API",
        "stream million rows",
        "multi database query"
    ],
    transcript: [
        {
            t: 0,
            title: "Intro",
            text: "With API Maker, you read data from six databases with one query language. You use find, select, sort, and limit, with the operators of MongoDB. They work on MySQL, Oracle, and the others too. In this video, the dashboards of Calm Home ask their questions."
        },
        {
            t: 20,
            title: "Reading data, the usual way",
            text: "Reading from many databases is usually hard. Each one has its own way to write a query, like LIMIT here and FETCH NEXT there. You need a query builder for each database, or you glue strings together. And big exports load every row before the first byte goes out. With API Maker, you write one query, in JSON. The server turns it into the language of each database. And big reads are streamed, a group of rows at a time."
        },
        {
            t: 49,
            text: "In this video: one query on three databases, count and distinct, an aggregate on MongoDB, and a million rows, streamed."
        },
        {
            t: 59,
            title: "One query, three engines",
            text: "Open API Testing. Pick mysql, then orders, then the API Query for get data. We want the orders that are shipped or delivered, with a total of three hundred or more. That goes in find, with in and gte. Then we ask for three columns, sorted by total, only the first three, and the total count. Send. We get three orders, and fifty eight in all. Now MongoDB. Pick the products."
        },
        {
            t: 104,
            text: "We use the same keys. We ask for bedroom or lighting, with a price of a hundred or more. Send. We get three products, and four in all. And now Oracle. Pick the employees. We ask for a salary of nine thousand or more. Send. We get the top three, and eleven in all. Three databases, one language, and one answer shape. Behind the same query, each database is asked in its own words."
        },
        {
            t: 144,
            text: "MySQL gets LIMIT. Oracle gets FETCH NEXT. MongoDB gets a limit on its cursor. If an operator works only on MongoDB, SQL refuses it by name. It is never ignored."
        },
        {
            t: 159,
            title: "Every operator",
            text: "Every operator of MongoDB also works on the SQL databases, with the meaning SQL gives it. On the MySQL orders, we ask for coupon_code null. SQL asks IS NULL. We get a hundred and six orders with no coupon. Next, $expr compares two columns of the same row. We get sixty orders where the discount is bigger than the shipping cost. Now PostgreSQL. Pick the customers. $nor means none of its conditions."
        },
        {
            t: 199,
            text: "We also use a regular expression that ignores capital letters. We get Jonas and Jack. Their first name starts with a J, and they are not active. Now MongoDB again, with the products. $like takes a SQL pattern, and $slice keeps one variant of each product. We get two lamps, with one variant each. Behind each operator are the words of each database. null becomes IS NULL on all of them, never equals null, which matches no row."
        },
        {
            t: 236,
            text: "$expr compares the columns themselves. A regular expression becomes REGEXP on MySQL, a tilde on PostgreSQL, and REGEXP_LIKE on Oracle. SQL Server has none, so it gets a LIKE that means the same. And under every operator, each value is first changed into the type of its column, by the schema."
        },
        {
            t: 258,
            title: "Count and distinct",
            text: "Now order_events. It has a million rows. Pick Count, and ask for the delivered events. Send. We get one hundred and forty two thousand, eight hundred and fifty seven. Now the orders. Pick Distinct, with the field status. Send. We get its six values."
        },
        {
            t: 288,
            title: "Aggregate",
            text: "MongoDB also has the aggregation pipeline. Pick the reviews, and the API Aggregate. We group the reviews by rating, and sort them. Send. Sixty reviews have five stars, forty five have four, and fifteen have three."
        },
        {
            t: 307,
            title: "Streamed",
            text: "For big reads, there are the stream APIs: get all by stream, and query by stream. Here, a million order events. Over a hundred megabytes come in about a second, on this laptop. The rows leave the database a thousand at a time. They go out while the next thousand is read."
        },
        {
            t: 327,
            title: "Good to know",
            text: "Good to know. The same keys work as query parameters of get all, written in JSON5. getTotalCount counts every match, whatever the limit. A select that names a column that does not exist is refused, with its name. And deep populate adds rows from other tables to any read."
        },
        {
            t: 347,
            title: "Built on standards",
            text: "One query language, the one of MongoDB, on every database. The server asks each database in its own language. So a client, or an AI assistant, learns one language, and reads from all six databases."
        },
        {
            t: 364,
            title: "Recap",
            text: "To sum up. One query, in JSON, on every database. Count, distinct, and aggregate. A million rows, streamed. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
