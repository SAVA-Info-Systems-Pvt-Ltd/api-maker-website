// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "The home page and categories",
        "One product, four engines",
        "The cart, and a customer who signs in",
        "An order and its shipment",
        "The code of a product, the layout and lib, every table in one file",
        "On a phone, and what it took"
    ],
    chapters: [
        {
            t: 0,
            title: "Intro"
        },
        {
            t: 13,
            title: "A storefront, the usual way"
        },
        {
            t: 60,
            title: "The storefront"
        },
        {
            t: 86,
            title: "One product, four engines"
        },
        {
            t: 107,
            title: "The cart"
        },
        {
            t: 124,
            title: "A customer"
        },
        {
            t: 164,
            title: "Four engines"
        },
        {
            t: 184,
            title: "The code"
        },
        {
            t: 241,
            title: "On a phone"
        },
        {
            t: 262,
            title: "What it took"
        },
        {
            t: 277,
            title: "Built on standards"
        },
        {
            t: 293,
            title: "Recap"
        }
    ],
    tags: [
        "ecommerce website",
        "online store backend",
        "SSR storefront",
        "multi database ecommerce",
        "headless commerce",
        "full stack ecommerce"
    ],
    transcript: [
        {
            t: 0,
            title: "Intro",
            text: "This is the Calm Home storefront. It is a real shop on four databases, rendered by API Maker. In this video, you walk through it as a customer. Then you read the code of each page."
        },
        {
            t: 14,
            title: "A storefront, the usual way",
            text: "A storefront on several databases usually needs a lot. A frontend application. An API for each source of data. Sign in and sessions to build. A filter in every query, so customers see only their own orders. And a cache and an SEO setup on top. With API Maker, pages are TSX, next to the data. One loader reads several engines at once. Customers sign in with the auth providers of the account."
        },
        {
            t: 44,
            text: "And rules keep every table to what it is allowed to show. In this video: the storefront in a browser, one product from four engines, the cart, the orders of a customer, the code of each page, the shop on a phone, and what it took."
        },
        {
            t: 61,
            title: "The storefront",
            text: "The home page shows the featured products, read from MongoDB. The categories come from the catalog too. There are eight of them, read by the loader of the layout, so every page has them in its menu. A category lists its products, nine to a page, each with its icon from Lucide, a UI library of the catalog. The menu leads to every category."
        },
        {
            t: 86,
            title: "One product, four engines",
            text: "The page of a product reads four engines, in one request. The product and its reviews come from MongoDB. How often it was ordered comes from MySQL: twenty times. Its stock in each warehouse comes from SQL Server, and the first names of the reviewers come from PostgreSQL. No API was written for any of it."
        },
        {
            t: 108,
            title: "The cart",
            text: "Click Add to cart. The cart is a cookie of the visitor. Its prices are read again from the catalog on the server, never taken from the browser. And the page of a product shows nothing about its visitor, so the server keeps it for a minute, for everyone."
        },
        {
            t: 124,
            title: "A customer",
            text: "Now a customer. The orders page needs a signed in customer, so the visitor goes to the sign in page. Kabir types an email and a password, and signs in with the auth provider customers, over PostgreSQL. The menu greets Kabir, and the orders come from MySQL. They are only the orders of Kabir. Here is one order. Its lines and its discount come from MySQL, and its shipment comes from SQL Server: Blue Dart, in transit, from the Ahmedabad hub."
        },
        {
            t: 158,
            text: "The account page shows what the auth provider gave: the name, the email, and the loyalty tier."
        },
        {
            t: 164,
            title: "Four engines",
            text: "MongoDB holds the catalog, its categories, and its reviews. SQL Server holds the stock and the shipments. PostgreSQL holds the customers who sign in. MySQL holds the orders and their lines. Every page reads what it needs, on the server, under the rules of one file."
        },
        {
            t: 184,
            title: "The code",
            text: "Now the code. The page of a product is one loader. It makes five reads at the same time: the product, its stock, the warehouses, its reviews, and the count of its orders. Then it reads the first names of the reviewers. Below it, the page is plain TSX. The layout has a loader too, for the categories of the menu. lib slash shop holds the order of a customer."
        },
        {
            t: 217,
            text: "Its row is checked against the rule of the table, then come its lines and its shipments. And site dot config lists the nine tables the storefront reads, in four engines, each with its rule. There are column rules for the products and the customers, and row rules for the orders. A table that is not listed cannot be read."
        },
        {
            t: 245,
            title: "On a phone",
            text: "On a phone, the storefront fits the screen. The menu folds. The page of a product keeps its stock and its reviews."
        },
        {
            t: 262,
            title: "What it took",
            text: "What did it take? The Shop template, thirteen of its files changed, two hundred and thirty four lines added, four engines, and not one API endpoint written. The storefront is in the folder of this video, so you can make it again."
        },
        {
            t: 277,
            title: "Built on standards",
            text: "Every page follows the same layout, so a person or an AI assistant finds their way. The rules are in one file, easy to review. And the cache, CSRF, escaping, and the content security policy come by default."
        },
        {
            t: 294,
            title: "Recap",
            text: "To sum up. A storefront on four engines, from a template. One loader reads several databases at once. Customers sign in, and see their own orders. Every table has its rule. And it is responsive, cached, and secure by default. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
