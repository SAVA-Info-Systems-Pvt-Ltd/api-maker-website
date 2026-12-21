// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoEntry } from '../../videos.types';

export const V_ROLES_AND_ROW_OWNERSHIP: VideoEntry = {
    slug: "roles-and-row-ownership",
    key: "26_rbac_best_practices",
    youtubeId: "XDKvcFvg1Lg",
    title: "Role-Based Access and Row Ownership: Users See Only Their Own Data",
    label: "Roles",
    number: 38,
    seconds: 374,
    uploaded: "2026-12-21T03:25:07.561Z",
    hook: "Groups decide which APIs a caller may use; which rows are theirs is the other half. Give the customers of Calm Home access to their own orders and nothing else: roles as groups, a pre-hook that scopes rows with $and, rules that fail closed, g.req.auth, and a hook for one application only.",
    chapters: 10,
    playlist: "security",
    playlists: [
        "complete-course",
        "security"
    ],
    docs: {
        label: "Handle role based permissions",
        url: "https://docs.apimaker.dev/v4/docs/authorization/handle-role-based-permissions.html"
    },
    site: {
        label: "Access Management",
        url: "/access-management"
    },
    related: []
};
