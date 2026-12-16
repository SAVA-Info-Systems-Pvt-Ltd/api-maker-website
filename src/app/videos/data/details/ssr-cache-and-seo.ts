// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "A page says how long it is kept, never the wrong one",
        "The head of a page, and what the server writes",
        "robots.txt, and every product in the sitemap",
        "UI libraries, with their hashes and the CSP",
        "Smaller images",
        "Security by default, and a domain of its own"
    ],
    chapters: [
        {
            t: 0,
            title: "Intro"
        },
        {
            t: 16,
            title: "Going live, the usual way"
        },
        {
            t: 67,
            title: "The page cache"
        },
        {
            t: 143,
            title: "SEO"
        },
        {
            t: 185,
            title: "robots and sitemap"
        },
        {
            t: 217,
            title: "UI libraries"
        },
        {
            t: 277,
            title: "Images"
        },
        {
            t: 310,
            title: "Security by default"
        },
        {
            t: 336,
            title: "Going live"
        },
        {
            t: 392,
            title: "Recap"
        }
    ],
    tags: [
        "website SEO",
        "page cache",
        "sitemap",
        "JSON-LD",
        "image optimization",
        "subresource integrity",
        "custom domain"
    ],
    transcript: [
        {
            t: 0,
            title: "Intro",
            text: "A website must be fast, found by search engines, and safe with the code and pictures it sends. In this video, the Calm Home shop gets a page cache, SEO, a UI library pinned by its hashes, smaller images, and its own domain."
        },
        {
            t: 17,
            title: "Going live, the usual way",
            text: "Going live usually means more work. A cache in front of the site, with rules and purges. And one day, the page of a signed in customer is served to everyone. An SEO plugin for each framework. Script tags copied from a CDN without their hashes. And a separate pipeline for images. With API Maker, a page says how long the server keeps it. A personal page is never shared."
        },
        {
            t: 45,
            text: "The server writes the head, the sitemap, and robots. Libraries are pinned with their hashes. And images are made smaller in the panel. In this video: the page cache, what it saves, the head of a page and its JSON-LD, robots and the sitemap, UI libraries, images, security by default, and going live."
        },
        {
            t: 67,
            title: "The page cache",
            text: "The page of a product says it in its config. It is kept for sixty seconds, for everyone, with the tag products. After that, it is sent a little old for five more minutes, while one request renders it again. The Routes view shows a bolt for every kept page, and who can open each page. The account pages are for signed in customers, as their layout says. The first request renders the page, with three reads of MongoDB."
        },
        {
            t: 96,
            text: "It is a miss, in a few milliseconds. The next requests are hits, in a fraction of a millisecond. That is many times faster. A part of the address that the page does not use, like utm source, makes no new copy. And a save of the website clears every copy, so the next request renders the new version. The cache never shows the wrong page. A page is kept for everyone only when it says public, and the visitor is not signed in."
        },
        {
            t: 125,
            text: "A page that read a cookie, a header, or the address of its visitor is never shared. ctx dot revalidate clears every page of a tag, for example after a change of stock. And each copy keeps a place for the CSRF token, so every visitor still gets their own."
        },
        {
            t: 143,
            title: "SEO",
            text: "Search engines and social networks read the head of a page. The template already gives this page a title, a description, and a canonical address, from its data. Import serialize, give the page a picture for shared links, and write the JSON-LD of the product: its name, its description, and its price. Save it. A visitor sees the same page. The server writes the head. It writes the title through the title template, the description, Open Graph, and the card of a shared link, with full addresses, and the canonical address."
        },
        {
            t: 179,
            text: "The JSON-LD comes out as safe JSON, because serialize escapes anything that could close the script."
        },
        {
            t: 186,
            title: "robots and sitemap",
            text: "robots dot txt allows every page, and names the sitemap. sitemap dot xml lists the pages that are for everyone. The account pages are closed by their layout, so they are not in it. A page that takes a value, like the page of each product, is listed by an endpoint. sitemap dot xml dot ts reads the catalog and answers with the XML, with one address for each of the thirty six products."
        },
        {
            t: 222,
            title: "UI libraries",
            text: "UI libraries lists what the browsers of the visitors load. For this shop, it is Bootstrap and its icons. The catalog has the common libraries, each pinned to a version. GLightbox shows its files, each with its SHA 384 hash, and how a page uses it. Load it only on the pages of the products, and add it. In the page, every file of a library carries its hash. So if a file is changed on the CDN, the browser refuses it."
        },
        {
            t: 256,
            text: "A page that does not load GLightbox does not mention it. The content security policy lets in the origin of the libraries, and the nonce of this answer. So a script tag written by hand does not run. And you can host a library with the website instead. Its files are copied to public, and checked against the same hashes."
        },
        {
            t: 277,
            title: "Images",
            text: "Photos straight from a camera weigh megabytes. Right click on the folder of images, and pick Compress images. There are two prints, several megabytes in all. Pick WebP, and get an estimate first. Nothing is written yet. Click Compress. The panel says what it writes, and that Git keeps the originals. Megabytes are saved, and most of the weight is gone. Location data is removed, and photos are turned upright."
        },
        {
            t: 310,
            title: "Security by default",
            text: "And security comes by default. Every value a page shows is escaped. Every answer has a strict content security policy, with its own nonce. It also has the headers that keep it out of frames of other sites, keep its type as sent, and turn the camera and microphone off. Forms carry their CSRF token, sessions are sealed, and a page reaches only its tables, columns, and rows."
        },
        {
            t: 337,
            title: "Going live",
            text: "Now we go live. A website answers on the port of the APIs, after the path of its account and its name. List its domain in site dot config, and point a reverse proxy at it. For that host, every link, asset, and redirect loses the prefix, and robots names the sitemap at the domain. Behind HTTPS, the session cookie is Secure, and browsers get strict transport security. Every server of the installation answers every website."
        },
        {
            t: 368,
            text: "It is one program, and one deployment. A save, or a Git pull, makes a new version on every server. The settings of the installation give the threads that render, the memory and time of a page, and the size of the page cache. And every website is a folder in Git, kept in sync with VS Code by the local client, with a guide in the docs for AI assistants."
        },
        {
            t: 393,
            title: "Recap",
            text: "To sum up. The server keeps pages, and never shows the wrong one. The server writes the head, JSON-LD, robots, and the sitemap. UI libraries are pinned with their hashes. Images are made smaller in the panel. And it is safe by default, on its own domain. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
