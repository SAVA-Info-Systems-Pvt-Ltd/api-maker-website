/*
 * The datasets of API Maker, as a page shows them and as search engines read them (Google Dataset Search, schema.org).
 *
 * What is said of a dataset is written by build-work/datasets.ts into shared/datasets/<name>.ts, from the data itself and from
 * build-work/datasets-meta.ts (its name, its description, its page). A page which shows one puts it in `datasets`
 * (topic-pages/topic-page.types.ts), and has then its structured data and its download links. /datasets lists them all.
 */
export interface DatasetFile { format: string; url: string; kb: number }

interface Dataset {
    id: string;             // the name of its files : /json/<id>.json, /json/<id>.csv
    group: string;          // its part of /datasets
    icon: string;
    text: string;           // a line on the page
    name: string;
    description: string;
    rows: number;           // of the CSV file
    columns: number;
    date: string;           // the last day the data is of
    ld: string;             // the @id of its schema.org Dataset ; on this site, from the root
    files: DatasetFile[];
}

export interface SiteDataset extends Dataset {
    path: string;           // the page which shows it, and the place on it
    aliases?: string[];
    keywords: string[];
    technique?: string;
    variables: string[];
    covers: string;         // the day the data is of, or the first and the last one
    published: string;
    modified: string;       // the day the rows or the words changed last
}

// A table of the docs : its page there has its Dataset
export interface DocsDataset extends Dataset {
    url: string;
}

const SITE = 'https://apimaker.dev';
export const DATASETS_PATH = '/datasets';
export const DATA_LICENSE = { name: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/' };
const ORGANIZATION = { '@id': `${SITE}/#organization` };
const CATALOG = { '@type': 'DataCatalog', '@id': `${SITE}${DATASETS_PATH}#catalog`, name: 'API Maker datasets', url: `${SITE}${DATASETS_PATH}` };
const TYPES: Record<string, string> = { JSON: 'application/json', CSV: 'text/csv' };

// The Dataset of the page which shows it, and of no other page
export const datasetLd = (item: SiteDataset): Record<string, unknown> => ({
    '@type': 'Dataset',
    '@id': SITE + item.ld,
    name: item.name,
    ...(item.aliases ? { alternateName: item.aliases } : {}),
    description: item.description,
    url: SITE + item.path,
    inLanguage: 'en',
    datePublished: item.published,
    dateModified: item.modified,
    version: item.date,
    temporalCoverage: item.covers,
    creator: ORGANIZATION,
    publisher: ORGANIZATION,
    license: DATA_LICENSE.url,
    isAccessibleForFree: true,
    keywords: item.keywords,
    ...(item.technique ? { measurementTechnique: item.technique } : {}),
    variableMeasured: item.variables,
    includedInDataCatalog: CATALOG,
    distribution: item.files.map(file => ({
        '@type': 'DataDownload', name: `${item.id}.${file.format.toLowerCase()}`, encodingFormat: TYPES[file.format], contentUrl: SITE + file.url, contentSize: `${file.kb} KB`,
    })),
});

// The catalog, on /datasets : each dataset in short. `sameAs` is the page which describes it whole, as Google asks for a dataset which
// is marked up in two places
export const catalogLd = (description: string, items: (SiteDataset | DocsDataset)[]): Record<string, unknown> => ({
    ...CATALOG,
    description,
    inLanguage: 'en',
    license: DATA_LICENSE.url,
    creator: ORGANIZATION,
    publisher: ORGANIZATION,
    dataset: items.map(item => {
        const [id, url] = 'path' in item ? [SITE + item.ld, SITE + item.path] : [item.ld, item.url];
        return { '@type': 'Dataset', '@id': id, name: item.name, description: item.description, url, sameAs: url, license: DATA_LICENSE.url, creator: ORGANIZATION };
    }),
});
