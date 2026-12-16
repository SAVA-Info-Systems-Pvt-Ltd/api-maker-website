import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FooterComponent } from '../footer/footer.component';
import { SeoService } from '../shared/seo.service';

/** Where the licenses are bought : every button of this page that says "API Maker Cloud" opens it. */
export const CLOUD_URL = 'https://cloud.apimaker.dev';

interface Step {
    icon: string;
    title: string;
    text: string;
}

interface Term {
    value: string;
    unit: string;
}

interface Service {
    icon: string;
    title: string;
    lead: string;
    points: string[];
}

interface Faq {
    q: string;
    a: string;
}

/*
 * The page the "Buy a license" button of the admin panel opens (page Licenses). It sends the visitor to API Maker Cloud.
 * Every fact is what API Maker Cloud does today (AM_Cloud/api_maker_cloud and its APIs in AM_Cloud/sava_production) :
 * check it there before changing a sentence. The servers of API Maker Cloud are left out on purpose : this page is
 * about the licenses, the helpdesk and the account. No price is written here : the prices are on API Maker Cloud.
 */

// The steps from the cloud to a server which runs with its key. The labels are the ones of API Maker Cloud and of the
// admin panel : "Licenses", "Buy License", "Lifetime", "Set Key".
const STEPS: Step[] = [
    {
        icon: 'fa-solid fa-user-plus',
        title: 'Create your account',
        text: 'Register on API Maker Cloud with your email. A verification code comes by mail. Already have an account? Log in.',
    },
    {
        icon: 'fa-solid fa-key',
        title: 'Open Licenses, press Buy License',
        text: 'Give the license the name of the application or the server it will run, and a note if you like.',
    },
    {
        icon: 'fa-solid fa-infinity',
        title: 'Choose Lifetime',
        text: 'You pay once and the license never ends. Or choose 6 months, 1 year, 2 years or 3 years.',
    },
    {
        icon: 'fa-solid fa-credit-card',
        title: 'Pay',
        text: 'By card, netbanking or UPI through Razorpay, or from the balance of your wallet. The price is shown before you pay.',
    },
    {
        icon: 'fa-regular fa-copy',
        title: 'Copy the key',
        text: 'One click on the Licenses page. The key stays hidden on the screen until you show it.',
    },
    {
        icon: 'fa-solid fa-plug-circle-check',
        title: 'Paste it in your admin panel',
        text: 'Page Licenses, button Set Key. The server checks the key and its APIs run at once.',
    },
];

// The terms API Maker Cloud sells besides Lifetime (licenseTermMonths of the cloud : 6, 12, 24, 36)
const TERMS: Term[] = [
    { value: '6', unit: 'months' },
    { value: '1', unit: 'year' },
    { value: '2', unit: 'years' },
    { value: '3', unit: 'years' },
];

// What API Maker Cloud does besides selling the key. Servers are left out on purpose.
const SERVICES: Service[] = [
    {
        icon: 'fa-solid fa-key',
        title: 'License management',
        lead: 'Every license of your company on one page, with the numbers you open it for.',
        points: [
            'Days left, end date and status of each license',
            'Counts at the top: in force, expiring soon, expired',
            'Last validated: see which keys your servers still use',
            'A key no server checked for a while is marked Inactive',
            'Search, filter, rename, add a description, remove',
        ],
    },
    {
        icon: 'fa-solid fa-bell',
        title: 'Renewals and reminders',
        lead: 'A license with a term never ends by surprise.',
        points: [
            'A mail 10, 7, 3 and 1 day before a license ends',
            'Renew one license, or tick many and renew them in one payment',
            'The key stays the same: nothing to change on the server',
            'Renew early: the new term starts where the old one ends',
            'Move to Lifetime when you renew',
        ],
    },
    {
        icon: 'fa-solid fa-life-ring',
        title: 'Helpdesk',
        lead: 'Talk to the team that builds API Maker.',
        points: [
            'Support tickets with Low, Medium or High priority',
            'The whole conversation with the support team in one place',
            'A mail when the team replies, and when the ticket is closed',
            'Email an inquiry: a question, a suggestion or a complaint',
            'Video tutorials, from the first server to production',
        ],
    },
    {
        icon: 'fa-solid fa-wallet',
        title: 'Wallet and invoices',
        lead: 'Pay as you like, and keep every paper your accountant asks for.',
        points: [
            'A prepaid wallet: add funds, pay licenses from the balance',
            'Every credit and debit of the wallet, newest first',
            'An invoice for each payment, ready to download',
            'Your name and company from your profile on every invoice',
            'Withdraw the remaining balance to a bank account or a UPI ID',
        ],
    },
    {
        icon: 'fa-solid fa-server',
        title: 'Moving to a new machine',
        lead: 'A key works on one machine at a time, and it can move with you.',
        points: [
            'A key binds to the first machine that uses it',
            'The Licenses page shows the MAC address each key is bound to',
            'Reset the MAC address, then paste the key on the new machine',
            'Payment history of each license, one click away',
        ],
    },
    {
        icon: 'fa-solid fa-code',
        title: 'Licensing API for partners',
        lead: 'Agencies which install API Maker for many clients can automate it.',
        points: [
            'Create and remove licenses from your own scripts',
            'A personal API token, made on API Maker Cloud',
            'Licenses made by the API are marked API on the Licenses page',
            'Offered to partner accounts: write to us',
        ],
    },
];

// Questions of the page : shown word for word, and given to search engines as FAQPage
const FAQS: Faq[] = [
    {
        q: 'How many licenses do I need?',
        a: 'One per server. Three servers behind a load balancer need three licenses. API Maker on your own computer, with '
            + 'API Maker Launchpad, is free and needs none.',
    },
    {
        q: 'Why do you recommend Lifetime?',
        a: 'You pay once and the license never ends: no renewal to plan, no reminder mails, and your APIs never pause because a '
            + 'date has passed.',
    },
    {
        q: 'What happens when a license with a term ends?',
        a: 'The admin panel keeps working and the APIs pause. Renew the license on API Maker Cloud: the key stays the same. Then '
            + 'press Check again on the page Licenses of the admin panel and the APIs run again. Nothing is deleted.',
    },
    {
        q: 'Can I try API Maker before I buy?',
        a: 'Yes. A new server works for 7 days without a license key: no card, nothing to request. After them, a server without '
            + 'a key pauses its APIs until you paste one in the admin panel.',
    },
    {
        q: 'I moved to a new machine. Do I need a new license?',
        a: 'No. A key binds to the machine that uses it first. Reset its MAC address on the page Licenses of API Maker Cloud, '
            + 'then paste the same key on the new machine.',
    },
    {
        q: 'How can I pay?',
        a: 'By card, netbanking or UPI through Razorpay, or from the balance of your API Maker Cloud wallet. Each payment has an '
            + 'invoice you can download.',
    },
    {
        q: 'Do my servers have to run on API Maker Cloud?',
        a: 'No. Your servers run where you choose: your cloud, your data centre or your office. A license works on any of them.',
    },
];

@Component({
    selector: 'app-license-buy',
    standalone: true,
    imports: [FooterComponent, RouterLink],
    templateUrl: './license-buy.component.html',
    styleUrl: './license-buy.component.scss'
})
export class LicenseBuyComponent {

    readonly cloudUrl = CLOUD_URL;
    readonly steps = STEPS;
    readonly terms = TERMS;
    readonly services = SERVICES;
    readonly faqs = FAQS;

    constructor() {
        inject(SeoService).set({
            title: 'Buy an API Maker license – API Maker Cloud',
            description: 'Buy an API Maker license on API Maker Cloud: Lifetime or a term, paid by card, UPI or wallet. Keys, renewals, invoices and tickets in one place.',
            path: '/license-buy',
            crumbs: [{ name: 'Buy a license', path: '/license-buy' }],
            faqs: FAQS,
        });
    }

    /** "How it works" : a plain `#id` link would go to the home page, the base of every link of the site. */
    scrollTo(id: string) {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

}
