// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "One save for one row or many",
        "One bad row: nothing written",
        "Update many, and remove by query",
        "A wishlist on MongoDB: push and pull in place",
        "The same calls on every engine"
    ],
    chapters: [
        {
            t: 0,
            title: "Intro"
        },
        {
            t: 16,
            title: "Writing data, the usual way"
        },
        {
            t: 54,
            title: "Several rows at once"
        },
        {
            t: 103,
            title: "Many rows at once"
        },
        {
            t: 147,
            title: "Arrays of MongoDB"
        },
        {
            t: 207,
            title: "Good to know"
        },
        {
            t: 230,
            title: "Built on standards"
        },
        {
            t: 242,
            title: "Recap"
        }
    ],
    tags: [
        "REST API insert update delete",
        "bulk insert API",
        "update many API",
        "remove by query",
        "MongoDB push pull",
        "array operations API",
        "all or nothing write"
    ],
    transcript: [
        {
            t: 0,
            title: "Intro",
            text: "In API Maker, you can save one row or many, update and remove rows by a filter, and add items to an array. The same calls work on every database. In this video, we make the coupons of a festival, and a wishlist."
        },
        {
            t: 16,
            title: "Writing data, the usual way",
            text: "Writing data usually means a lot of code. One insert endpoint for each table, and a loop to save many rows. When one row is wrong, half of the batch is already written. And to add one item to an array, you read the whole array and write it back. With API Maker, one save works for one row or many. The whole batch is checked before any row is written."
        },
        {
            t: 41,
            text: "And on MongoDB, push and pull change an array in place. In this video: many rows saved at once, one bad row, update many, remove by query, and push and pull."
        },
        {
            t: 55,
            title: "Several rows at once",
            text: "Open API Testing. Pick mariadb, then marketing, then coupons, and the API Save single-multiple. We type two coupons for the Festival of Lights, in one array. But the second one has a discount of twenty, written in words. Send. The answer is four hundred, with the field and the reason. And neither coupon is saved, because the whole array is checked first. We change twenty into a number. Send again."
        },
        {
            t: 96,
            text: "The answer is two hundred and one. Both coupons are saved, and the database gave them their numbers."
        },
        {
            t: 104,
            title: "Many rows at once",
            text: "Now pick Update many. In find, we give the two codes. In data, we set a thousand uses for each. Send. updatedRowsCount is two. One call changes every row the find matches. Now pick Remove by query, with the same find, and returnData set to true. Send. deletedRowsCount is two. With returnData, you also get the rows as they were, with their IDs. That is enough to log what was removed, or to put it back."
        },
        {
            t: 141,
            text: "Without returnData, you get only the count. That is faster when many rows go."
        },
        {
            t: 149,
            title: "Arrays of MongoDB",
            text: "Now MongoDB, with the wishlists. We save a wishlist of a customer, called Festival gifts, with the Ash nightstand in it. It is saved. Pick Array operations. The body says which document to change, and what to do. The find picks the wishlist by its name. Then, in operations, we push to the path items, with dataToPush: the Glow strip. Send. Now there are two items. To remove one, pull takes a queryToRemove instead."
        },
        {
            t: 195,
            text: "Here, the product ID of the nightstand. Send. One item is left. The document is changed in place. It is never read and written back whole."
        },
        {
            t: 207,
            title: "Good to know",
            text: "Good to know. Update by ID changes one row, and replace by ID replaces a whole MongoDB document. Master save writes rows of many tables, across databases, in one call. Every write of a SCHEMA API goes through the schema: changes of type, rules, and encryption. And a write clears the cached answers of its table."
        },
        {
            t: 231,
            title: "Built on standards",
            text: "One shape of write, on every database. A batch is checked before a single row is written. So a client, or an AI assistant, never leaves half a batch behind."
        },
        {
            t: 243,
            title: "Recap",
            text: "To sum up. One save, for one row or many. One bad row, and nothing is written. Update many, and remove by query. Push and pull, in place. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
