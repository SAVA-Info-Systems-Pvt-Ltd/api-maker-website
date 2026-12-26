/*
 * Who looks at a complaint, and where it stands when money goes back : the one place the pages read them from, so another
 * person is one change. The law of India wants the name, the designation and a way to reach them on a website which sells
 * (Consumer Protection (E-Commerce) Rules 2020, rule 4). API Maker Cloud, where licenses are bought, names the same person :
 * SITE.grievance in src/website/site/site.ts of api_maker_cloud. Change both. src/index.html names the contact person of the
 * company for search engines ("#contact-person") : today the same one.
 *
 * build-work/policies.ts stops the build when a page which has to say this does not.
 */
export const GRIEVANCE_OFFICER = {
    name: 'Hitesh Rathod',
    role: 'Grievance Officer',
    phone: '+91 88664 96158',
    email: 'contact@apimaker.dev',
} as const;

/** When API Maker Cloud gives money back, how to ask for it and how long it takes. */
export const REFUND_POLICY_URL = 'https://cloud.apimaker.dev/return-and-cancellation-policy#refunds';
