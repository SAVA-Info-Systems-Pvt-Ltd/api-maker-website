// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "SSR Websites, and seven templates",
        "The workspace: files are routes",
        "Edit, save, see it, and mistakes caught at the save",
        "A new page from a model",
        "Every screen size, and the settings",
        "A real browser tab, rendered next to the data"
    ],
    chapters: [
        {
            t: 0,
            title: "Intro"
        },
        {
            t: 16,
            title: "A website, the usual way"
        },
        {
            t: 73,
            title: "A website from a template"
        },
        {
            t: 119,
            title: "The workspace"
        },
        {
            t: 144,
            title: "Files are routes"
        },
        {
            t: 167,
            title: "Edit and preview"
        },
        {
            t: 205,
            title: "A page from a model"
        },
        {
            t: 249,
            title: "Settings"
        },
        {
            t: 269,
            title: "A real browser tab"
        },
        {
            t: 284,
            title: "How it renders"
        },
        {
            t: 315,
            title: "One layout"
        },
        {
            t: 336,
            title: "Recap"
        }
    ],
    tags: [
        "server side rendering",
        "SSR",
        "TSX",
        "React SSR",
        "website builder",
        "SEO friendly website",
        "full stack"
    ],
    transcript: [
        {
            t: 0,
            title: "Intro",
            text: "API Maker serves websites too. You write the pages in TSX. The server renders them right next to your data, and you edit and preview them in the panel. In the next few minutes, you make the first pages of the Calm Home shop."
        },
        {
            t: 17,
            title: "A website, the usual way",
            text: "Even a simple website usually needs a lot. A separate frontend project. Its own server, to run and patch. An API layer between the pages and the data, with CORS, and tokens in the browser. A build and a deploy pipeline. And a security review of every form. With API Maker, a website is a folder of TSX files in the panel. The server that already holds your data renders it."
        },
        {
            t: 45,
            text: "It is compiled the moment you save. And it is secure by default: every value is escaped, every form is protected from CSRF, and the content security policy is strict. In this video: a website from a template, the workspace, files that are routes, a page edited with a live preview, a new page from a model, the site in a real browser tab, and how the server renders it."
        },
        {
            t: 74,
            title: "A website from a template",
            text: "SSR Websites is in APIs and Logic. The account has no website yet. So we make the first one. There are seven templates. Each one is a complete website, with comments that say why it is written that way. Starter shows every feature, and Blank starts empty. Then come Blog, Shop, Dashboard, Landing page, and Documentation. Shop lists what it shows: products with filters, a cart, sign in, checkout, and the orders of each customer."
        },
        {
            t: 105,
            text: "The title is Calm Home, and the name is store. The name is part of the address: slash s s r, slash calmhome, the path of the account, then slash store. Make the website."
        },
        {
            t: 119,
            title: "The workspace",
            text: "The workspace opens on the home page. At the top is the address of the website, and the problems of its files. There are none. On the left are the files of the template: pages, components, lib, data, public, and site dot config, the settings of the website. In the middle is the editor, with types for the pages. And on the right is the shop itself."
        },
        {
            t: 145,
            title: "Files are routes",
            text: "Files are routes. The Routes view lists them. index is the home page. products slash slug takes a part of the path. And a file under api is a JSON endpoint. It also says who can open each page, and which pages the server keeps in its cache. Preview opens one: the list of products."
        },
        {
            t: 168,
            title: "Edit and preview",
            text: "Now let us change the home page. Its headline says: things for a calm home. Make it: Calm Home, made to last. Command S saves the file. The server compiles it at once, and the preview reloads by itself. There is no dev server, and no build step. A mistake shows up when you save, not in front of a customer. Remove a closing tag, and save. The file does not compile, the count of problems turns red, and the compiler says what is wrong, and where."
        },
        {
            t: 201,
            text: "Undo, save, and the count is back to zero."
        },
        {
            t: 205,
            title: "A page from a model",
            text: "A new page starts from a model. New file from a template offers many: a page, a page with data, a form, a sign in page, a layout, a JSON endpoint, and an RSS feed. Pick Page, name it about, and make it. Write what Calm Home is, and save. The preview shows slash about. The preview can take the size of any screen. Pick a phone, turn it on its side, or type your own size."
        },
        {
            t: 242,
            text: "The shop follows, because the template is responsive."
        },
        {
            t: 250,
            title: "Settings",
            text: "Settings says what the website can do, as site dot config says it: the tables it reads and writes, its sign in, and its content security policy. For its own domain, it even writes the nginx and Caddy blocks for your reverse proxy."
        },
        {
            t: 270,
            title: "A real browser tab",
            text: "Now the real thing. The address opens the shop in a browser tab, and the new page with it. The browser gets finished HTML. It is one request, with no JSON to fetch, and no token in JavaScript."
        },
        {
            t: 284,
            title: "How it renders",
            text: "How does it work? When you save, the compiler turns TSX into plain string templates, and reads the settings as values. Each version of the website is built once. Pages render in small JavaScript engines, on their own threads, in the same process as the database clients of API Maker. Every request passes the same gates: the address, the session, who can open the page, the CSRF check, and the cache."
        },
        {
            t: 312,
            text: "A page reads its data on the server, in a loader."
        },
        {
            t: 316,
            title: "One layout",
            text: "Every website has the same folders. Its pages have types. And its settings are values that the server reads when you save, so a typo closes a page instead of opening it. This makes websites easy to review, for people and for AI assistants. The docs even have a guide written for assistants."
        },
        {
            t: 336,
            title: "Recap",
            text: "To sum up. A website comes from a template, at its own address. Files are routes. Pages are compiled when you save, and previewed live. New pages come from models. And pages render next to your data. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
