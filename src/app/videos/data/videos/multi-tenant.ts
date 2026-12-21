// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoEntry } from '../../videos.types';

export const V_MULTI_TENANT: VideoEntry = {
    slug: "multi-tenant",
    key: "33_multi_tenant",
    youtubeId: "HmYjQCDfHaM",
    title: "Multi-Tenant APIs: One Set of APIs, a Database per Tenant",
    label: "Multi-tenant",
    number: 11,
    seconds: 396,
    uploaded: "2026-12-21T03:31:03.415Z",
    hook: "One set of APIs for every customer, each with a database of its own. Keep tenants in a table named by the secret, build a multi-tenant instance with one structure for many databases, pick the tenant by path or header, refuse suspended tenants, keep every tenant apart, and move a tenant safely.",
    chapters: 11,
    playlist: "data",
    playlists: [],
    docs: {
        label: "Multi-tenant",
        url: "https://docs.apimaker.dev/v4/docs/features/multi-tenant.html"
    },
    site: {
        label: "Multi-Tenant",
        url: "/multi-tenant"
    },
    related: []
};
