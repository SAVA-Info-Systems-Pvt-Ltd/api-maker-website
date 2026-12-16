// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "Keys in the case the client asks for",
        "JSON, XML or YAML",
        "Flat objects",
        "Meta: the timing and details of a call",
        "Encrypted and compressed answers",
        "Every header, in one list"
    ],
    chapters: [
        {
            t: 0,
            title: "Intro"
        },
        {
            t: 17,
            title: "Shaping answers, the usual way"
        },
        {
            t: 54,
            title: "The shape of the answer"
        },
        {
            t: 134,
            title: "Meta and encryption"
        },
        {
            t: 174,
            title: "Compressed answers"
        },
        {
            t: 206,
            title: "Every header"
        },
        {
            t: 220,
            title: "Good to know"
        },
        {
            t: 243,
            title: "Built on standards"
        },
        {
            t: 257,
            title: "Recap"
        }
    ],
    tags: [
        "API request headers",
        "XML API response",
        "YAML API response",
        "camelCase snake_case",
        "flatten JSON",
        "encrypted API response",
        "compressed API response"
    ],
    transcript: [
        {
            t: 0,
            title: "Intro",
            text: "In API Maker, the client chooses the shape of the answer. It can pick the case of the keys, JSON, XML, or YAML, nested or flat objects, timing details, or an encrypted answer. Each one is a header, with no code on the server."
        },
        {
            t: 17,
            title: "Shaping answers, the usual way",
            text: "Shaping answers is usually extra work. You write a mapping layer for each client, to rename keys. You write an XML or YAML exporter next to the JSON one. And you add timers by hand, to find a slow call. With API Maker, the client asks with a header. Every API of every table understands it. And the timing and the group of a call come when you ask. In this video: the case of the keys, XML and YAML, flat objects, meta, an encrypted answer, and every header on one page."
        },
        {
            t: 55,
            title: "The shape of the answer",
            text: "Open API Testing. Pick the customers, and the API Get all. We ask for two rows, and three columns. Send. The keys are in snake case, like in the table. Now open the Header tab. Set x-am-response-case to camelCase. Send. Now we get firstName, lastName, and loyaltyTier. That is ready for a JavaScript client, with no mapping layer. Set it back to noChange. Now set x-am-content-type-response to text slash xml."
        },
        {
            t: 98,
            text: "Send. We get the same answer shape, as XML. Now text slash yaml. And we get YAML. Now the orders of MySQL, with their customer from PostgreSQL, by deep. Send. The customer is a nested object. Set x-am-response-object-type to make_flat. Send. Now there is one level, with keys like customer_id_first_name. It is ready for a grid, or a CSV file."
        },
        {
            t: 136,
            title: "Meta and encryption",
            text: "Now set x-am-meta to true. Send. We see the time spent in API Maker, and the group that let the call in. For a call that runs code, we also see the server and the sandbox that ran it. Only the admin panel gets this. Other callers get the answer without it. Now set x-am-get-encrypted-data to get_only_encryption. Send. data is null, and encryptedData holds the answer. It is encrypted with the transfer key of the secret."
        },
        {
            t: 170,
            text: "The app decrypts it with the same key, and gets the same rows."
        },
        {
            t: 174,
            title: "Compressed answers",
            text: "One more header is sent by every HTTP client: accept-encoding. A thousand order events are over a hundred kilobytes, as they are. Asked with br, the answer is several times smaller, with the same rows. With gzip, it is about the same. x-no-compression set to true turns it off for one call. And an answer under fifty kilobytes goes as it is. That limit is a setting of the server."
        },
        {
            t: 203,
            text: "Rows of a stream are never compressed."
        },
        {
            t: 206,
            title: "Every header",
            text: "Here is every header on one page. Some say who calls. Some set the shape of the answer. Some set the cache, the encryption, and the language. And some say where the code runs."
        },
        {
            t: 220,
            title: "Good to know",
            text: "Good to know. x-am-cache-control set to reset_cache clears the cached answers before a call. X-am-encrypted-payload says the body itself comes encrypted. x-am-internationalization gives the messages in a language. And every answer says where it came from, in x-am-data-source: api, or cache."
        },
        {
            t: 243,
            title: "Built on standards",
            text: "The client chooses the shape, and the server does the work. One way of doing it, for every API of every table. So a client written by an AI assistant just sets a header, instead of writing a mapper."
        },
        {
            t: 258,
            title: "Recap",
            text: "To sum up. Keys in any case. JSON, XML, or YAML. Nested or flat. Meta and encryption, when you ask. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
