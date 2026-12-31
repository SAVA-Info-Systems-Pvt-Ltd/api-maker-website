import { ChangeDetectionStrategy, Component, Input, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DATASETS_PATH, DATA_LICENSE } from '../dataset-ld';
import type { DocsDataset, SiteDataset } from '../dataset-ld';

interface Row {
    id: string;
    icon: string;
    name: string;
    text: string;
    path?: string;          // its page on this site, and the place on it
    fragment?: string;
    url?: string;           // its page in the docs
    facts: string;          // '36 rows · 13 columns · 27 December 2026'
    links: { format: string; size: string; url: string; name: string }[];
}

const day = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/**
 * Datasets with their download links : the files a page is made from (under its sources, topic-pages/topic-page.component.html, and on
 * /benchmarks), or a group of the page /datasets, where each one opens the page which shows it (`pages`).
 */
@Component({
    selector: 'app-dataset-list',
    standalone: true,
    imports: [RouterLink],
    templateUrl: './dataset-list.component.html',
    styleUrl: './dataset-list.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DatasetListComponent {
    rows: Row[] = [];
    @Input({ required: true }) set items(items: (SiteDataset | DocsDataset)[]) {
        this.rows = items.map(item => {
            const [path, fragment] = 'path' in item ? item.path.split('#') : [];
            return {
                id: item.id, icon: item.icon, name: item.name, text: item.text, path, fragment, url: 'url' in item ? item.url : undefined,
                facts: `${item.rows.toLocaleString('en-US')} rows · ${item.columns} columns · ${day(item.date)}`,
                links: item.files.map(file => ({ format: file.format, size: `${file.kb} KB`, url: file.url, name: file.url.split('/').pop() ?? '' })),
            };
        });
    }
    // On /datasets : the name opens the page of the dataset
    @Input() pages = false;
    // The place each dataset has in its address is here, and not in a section of the page : /benchmarks#requests
    @Input() anchors = false;
    // The license under the list
    @Input() license = true;

    readonly terms = DATA_LICENSE;
    readonly all = DATASETS_PATH;
    private readonly platformId = inject(PLATFORM_ID);

    toTop(fragment?: string): void {
        if (!fragment && isPlatformBrowser(this.platformId)) document.body.scrollTop = document.documentElement.scrollTop = 0;
    }
}
