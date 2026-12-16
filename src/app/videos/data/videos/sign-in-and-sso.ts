// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoEntry } from '../../videos.types';

export const V_SIGN_IN_AND_SSO: VideoEntry = {
    slug: "sign-in-and-sso",
    key: "25_auth_providers",
    youtubeId: "RY2YiTJ8XI4",
    title: "Sign-In for Your Users: DB Token Generator, Custom Tokens and SSO",
    label: "Auth providers",
    number: 37,
    seconds: 505,
    uploaded: "2026-12-11T01:05:15.365Z",
    hook: "Your app has people: customers, staff, partners. Auth providers let them sign in and tell every API who is calling, without one line of login code: a DB token generator over your own table with hashed passwords, signed and refreshed tokens, a custom token generator, single sign-on with Google, Azure AD and AWS, and g.req.auth in your code.",
    chapters: 13,
    playlist: "security",
    playlists: [
        "complete-course",
        "security"
    ],
    docs: {
        label: "Single sign-on",
        url: "https://docs.apimaker.dev/v4/docs/authorization/sign-in-providers.html"
    },
    site: {
        label: "Single Sign-On",
        url: "/single-sign"
    },
    related: []
};
