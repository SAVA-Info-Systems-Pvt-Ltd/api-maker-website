// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoEntry } from '../../videos.types';

export const V_VIRTUAL_FIELDS: VideoEntry = {
    slug: "virtual-fields",
    key: "11_virtual_fields",
    youtubeId: "cVmo-ZNTjqY",
    title: "Virtual Fields: One-to-Many Relations Across Databases",
    label: "Virtual fields",
    number: 22,
    seconds: 318,
    uploaded: "2026-12-21T03:14:53.060Z",
    hook: "Deep fills an id with the row it points to. A virtual field goes the other way: the rows of another table that point back here, like the orders of a customer, in one call, even from another database. Declare it in the schema, read a customer with their orders, reviews and tickets from three databases, and shape every level.",
    chapters: 11,
    playlist: "generated-apis",
    playlists: [
        "complete-course",
        "generated-apis"
    ],
    docs: {
        label: "Table schema",
        url: "https://docs.apimaker.dev/v4/docs/schema/schema.html"
    },
    site: {
        label: "Deep Populate",
        url: "/deep-populate"
    },
    related: []
};
