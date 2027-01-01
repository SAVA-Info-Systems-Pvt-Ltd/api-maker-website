import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, MetaDefinition, Title } from '@angular/platform-browser';

export const SITE_URL = 'https://apimaker.dev';
// What the picture of a shared link says. New file name, so WhatsApp, LinkedIn and Facebook fetch it fresh instead of the
// picture they keep for og-image.png (and og_image.png before it), which stay for the links shared then
const DEFAULT_IMAGE: SeoImage = {
    url: `${SITE_URL}/assets/images/og-open-source.png`, width: 1200, height: 630,
    alt: 'API Maker: open source backend, drop-in replacement for Supabase',
};
// The one of the pages about Supabase : the import which changes
export const SUPABASE_IMAGE: SeoImage = {
    url: `${SITE_URL}/assets/images/og-supabase.png`, width: 1200, height: 630,
    alt: 'Keep supabase-js, change one import: API Maker, the open source Supabase alternative',
};
// The robots tag of index.html, which every page keeps unless it says noindex
const DEFAULT_ROBOTS = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

// A step of the breadcrumb trail, after Home. The page itself comes last.
export interface SeoCrumb {
    name: string;
    path: string;
}

// The picture of the page in a shared link (Open Graph, Twitter) : the logo of API Maker unless the page has its own
export interface SeoImage {
    url: string;                            // full URL
    alt: string;
    width: number;
    height: number;
}

export interface PageSeo {
    title: string;
    description: string;
    path: string;                           // '/' for the home page
    image?: SeoImage;
    crumbs?: SeoCrumb[];
    faqs?: { q: string; a: string }[];      // questions the page shows, word for word
    jsonLd?: Record<string, unknown>[];     // more structured data about the page
    article?: { published: string; modified: string; author: string; topics: string[] };    // a post of the blog
    noindex?: boolean;                      // kept out of search engines : robots noindex, and out of the sitemap (build-work/sitemap.ts)
}

/**
 * Everything search engines and AI crawlers read from the head of a page : its title and description, the canonical
 * URL, the Open Graph and Twitter cards, and its structured data. The site wide structured data (the organization,
 * the website and the software) is in index.html ; each page adds its own under the id below. Prerendering runs the
 * pages, so all of it is in the HTML of every page.
 */
@Injectable({ providedIn: 'root' })
export class SeoService {
    private readonly title = inject(Title);
    private readonly meta = inject(Meta);
    private readonly doc = inject(DOCUMENT);

    set(page: PageSeo): void {
        const url = pageUrl(page.path);
        this.title.setTitle(page.title);
        this.tag('name', 'description', page.description);
        // Set on every page, so the next page after a noindex one gets the default back
        this.tag('name', 'robots', page.noindex ? 'noindex, follow' : DEFAULT_ROBOTS);
        this.tag('property', 'og:title', page.title);
        this.tag('property', 'og:description', page.description);
        this.tag('property', 'og:url', url);
        const image = page.image ?? DEFAULT_IMAGE;
        this.tag('property', 'og:type', page.article ? 'article' : 'website');
        this.articleTags(page.article);
        this.tag('property', 'og:image', image.url);
        this.tag('property', 'og:image:secure_url', image.url);
        this.tag('property', 'og:image:type', image.url.endsWith('.jpg') ? 'image/jpeg' : 'image/png');
        this.tag('property', 'og:image:width', String(image.width));
        this.tag('property', 'og:image:height', String(image.height));
        this.tag('property', 'og:image:alt', image.alt);
        this.tag('name', 'twitter:title', page.title);
        this.tag('name', 'twitter:description', page.description);
        this.tag('name', 'twitter:image', image.url);
        this.tag('name', 'twitter:image:alt', image.alt);
        this.canonical(url);
        this.structuredData(page, url);
    }

    // The days and the topics of a post ; the next page has none of them
    private articleTags(article: PageSeo['article']): void {
        this.doc.head.querySelectorAll('meta[property^="article:"]').forEach(tag => tag.remove());
        if (!article) return;
        this.meta.addTags([
            { property: 'article:published_time', content: article.published },
            { property: 'article:modified_time', content: article.modified },
            { property: 'article:author', content: article.author },
            ...article.topics.map(topic => ({ property: 'article:tag', content: topic })),
        ]);
    }

    private tag(attribute: 'name' | 'property', key: string, content: string): void {
        this.meta.updateTag(<MetaDefinition>{ [attribute]: key, content }, `${attribute}="${key}"`);
    }

    private canonical(url: string): void {
        let link = this.doc.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
        if (!link) {
            link = this.doc.createElement('link');
            link.setAttribute('rel', 'canonical');
            this.doc.head.appendChild(link);
        }
        link.setAttribute('href', url);
    }

    private structuredData(page: PageSeo, url: string): void {
        const crumbs = [{ name: 'Home', path: '/' }, ...(page.crumbs ?? [])];
        const graph: Record<string, unknown>[] = [{
            '@type': page.faqs?.length ? 'FAQPage' : 'WebPage',
            '@id': `${url}#webpage`,
            url,
            name: page.title,
            description: page.description,
            inLanguage: 'en',
            isPartOf: { '@id': `${SITE_URL}/#website` },
            about: { '@id': `${SITE_URL}/#software` },
            ...(crumbs.length > 1 ? { breadcrumb: { '@id': `${url}#breadcrumb` } } : {}),
            ...(page.faqs?.length
                ? {
                    mainEntity: page.faqs.map(faq => ({
                        '@type': 'Question',
                        name: faq.q,
                        acceptedAnswer: { '@type': 'Answer', text: faq.a },
                    })),
                }
                : {}),
        }];
        if (crumbs.length > 1) {
            graph.push({
                '@type': 'BreadcrumbList',
                '@id': `${url}#breadcrumb`,
                itemListElement: crumbs.map((crumb, i) => ({
                    '@type': 'ListItem',
                    position: i + 1,
                    name: crumb.name,
                    item: pageUrl(crumb.path),
                })),
            });
        }
        graph.push(...(page.jsonLd ?? []));

        // One script for the page : prerendered with it, and updated in place on the next navigation
        let script = this.doc.getElementById('am-page-ld');
        if (!script) {
            script = this.doc.createElement('script');
            script.id = 'am-page-ld';
            script.setAttribute('type', 'application/ld+json');
            this.doc.head.appendChild(script);
        }
        script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
    }
}

export function pageUrl(path: string): string {
    return path === '/' ? `${SITE_URL}/` : SITE_URL + path;
}
