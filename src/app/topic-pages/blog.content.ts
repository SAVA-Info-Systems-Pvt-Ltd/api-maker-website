import type { TopicPage, TopicPostCard } from './topic-page.types';
import { HTML_TO_PDF } from './blog-html-to-pdf.content';

/*
 * The blog (/blog) : its list, and its posts, newest first. A post is a topic page with a `post` (topic-page.types.ts), in a
 * file of its own, blog-<name>.content.ts. To add one : its file, its slug in TOPIC_SLUGS and its line in TOPIC_PAGE_FILES
 * (app.routes.ts), and its page in POSTS below. The list, the feed (public/blog/rss.xml), the search of the site, the
 * sitemap and llms.txt follow by themselves.
 */
const POSTS: TopicPage[] = [HTML_TO_PDF];

const cardOf = (page: TopicPage): TopicPostCard => {
    const { post } = page;
    if (!post) throw new Error(`blog.content.ts : ${page.path} has no post`);
    return { title: page.title, text: page.metaDescription, path: page.path, picture: post.image, published: post.published, minutes: post.minutes, topics: post.topics };
};
const slugOf = (page: TopicPage) => page.path.replace('/blog/', '');

const DESCRIPTION = 'The API Maker blog: tools we tested and APIs we built, step by step. Every post comes with its code, its numbers and a file of the data.';

const INDEX: TopicPage = {
    path: '/blog',
    name: 'Blog',
    metaTitle: 'API Maker Blog: Backend Tests, How-tos and Open Data',
    metaDescription: DESCRIPTION,
    chip: { icon: 'fa-pen-nib', label: 'Blog' },
    title: 'The API Maker blog',
    answer: 'We try a tool, build something real with it, and measure it. Every post shows the code, the commands and the numbers, so you can run it yourself.',
    actions: [
        { label: 'Read the newest post', icon: 'fa-book-open', path: POSTS[0].path },
        { label: 'All datasets', icon: 'fa-table', path: '/datasets' },
    ],
    sections: [
        { kind: 'posts', id: 'posts', title: 'All', accent: 'posts', posts: POSTS.map(cardOf) },
        {
            kind: 'cards', id: 'more', title: 'More to', accent: 'read', intro: 'The other places on this site with code, numbers and answers.',
            cards: [
                { icon: 'fa-book-open', title: 'Guides', text: 'How to make a REST API from a database, secure it, and choose a server for it.', path: '/guides' },
                { icon: 'fa-gauge-high', title: 'Benchmarks', text: 'How many requests a second API Maker answers, on servers from $5 a month.', path: '/benchmarks' },
                { icon: 'fa-table', title: 'Datasets', text: 'The data of our tests as JSON and CSV, free to use.', path: '/datasets' },
                { icon: 'fa-scale-balanced', title: 'Comparisons', text: 'API Maker beside Supabase, Hasura, Directus, Firebase and more.', path: '/compare' },
                { icon: 'fa-code', title: 'Custom APIs', text: 'Your own function behind a URL, live when you save it.', path: '/custom-api' },
                { icon: 'fa-circle-play', title: 'Videos', text: 'Each feature on the real admin panel, with a transcript.', path: '/videos' },
            ],
        },
    ],
    related: [
        { label: 'Install API Maker', path: '/api-maker-one-click-install-options', text: 'The desktop app, npm or Docker', icon: 'fa-download' },
        { label: 'API Maker is open source', path: '/open-source', text: 'Free, under the Apache License 2.0', icon: 'fa-code-fork' },
        { label: 'All features', path: '/features', text: 'What API Maker does, by category', icon: 'fa-rocket' },
    ],
    markdown: true,
    jsonLd: [{
        '@type': 'Blog',
        '@id': 'https://apimaker.dev/blog#blog',
        name: 'API Maker blog',
        description: DESCRIPTION,
        url: 'https://apimaker.dev/blog',
        inLanguage: 'en',
        publisher: { '@id': 'https://apimaker.dev/#organization' },
        blogPost: POSTS.map(page => ({ '@type': 'BlogPosting', '@id': `https://apimaker.dev${page.path}#article`, headline: page.title, url: `https://apimaker.dev${page.path}`, datePublished: page.post?.published, dateModified: page.post?.modified, image: page.post?.image.url })),
    }],
};

export const BLOG_PAGES: Record<string, TopicPage> = { index: INDEX, ...Object.fromEntries(POSTS.map(page => [slugOf(page), page])) };
