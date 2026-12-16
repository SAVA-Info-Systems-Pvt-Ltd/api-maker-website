import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { findFeature } from '../../features/features';
import { FooterComponent } from '../../footer/footer.component';
import { ENTERPRISE, ENTERPRISE_COMPARE_PATH, MARKETPLACE_WORDS, OPEN_SOURCE, listWords } from '../../shared/editions';
import { SeoService } from '../../shared/seo.service';
import { TOPIC_LOGOS } from '../../topic-pages/topic-logos';
import { COMPARE_CHOICES, COMPARE_FAQS, COMPARE_GROUPS, COMPARE_STEPS, ENTERPRISE_ADDS } from '../enterprise-compare.content';
import { CompareRow } from '../enterprise.types';
import { PagePart, PartBarComponent, showPart } from '../part-bar/part-bar.component';

// The two editions at the top, in four lines each
const EDITIONS = [
    {
        id: 'open', icon: 'fa-code-fork', name: 'API Maker', tag: 'Free and open source',
        lines: [
            { name: 'Price', text: 'Free' },
            { name: 'Databases', text: listWords(OPEN_SOURCE.databases) },
            { name: 'Your code', text: OPEN_SOURCE.languages },
            { name: 'From', text: 'API Maker Launchpad, npm or Docker' },
        ],
        link: { label: 'Start free', icon: 'fa-arrow-down', path: '/download' },
    },
    {
        id: 'enterprise', icon: 'fa-building', name: ENTERPRISE.name, tag: 'Open source API Maker, more features and support',
        lines: [
            { name: 'Price', text: 'Billed by your cloud' },
            { name: 'Databases', text: `The same, and ${listWords(ENTERPRISE.databases)}` },
            { name: 'Your code', text: `The same, and ${listWords(ENTERPRISE.languages)}` },
            { name: 'From', text: MARKETPLACE_WORDS },
        ],
        link: { label: 'Get it from your cloud', icon: 'fa-cloud', path: ENTERPRISE.path, fragment: 'get-it' },
    },
];

/**
 * /enterprise/compare : API Maker beside API Maker Enterprise. The two in four lines each, then every row
 * (../enterprise-compare.content.ts) under names of columns which stay in sight, with a search and "only what differs" ; then
 * what Enterprise adds to the features of both, which one to pick, and the way from one to the other. Only /enterprise links it.
 */
@Component({
    selector: 'app-enterprise-compare',
    standalone: true,
    imports: [RouterLink, FooterComponent, PartBarComponent],
    templateUrl: './enterprise-compare.component.html',
    styleUrls: ['../../features/features.component.scss', '../enterprise.scss', './enterprise-compare.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EnterpriseCompareComponent {
    readonly name = ENTERPRISE.name;
    readonly home = ENTERPRISE.path;
    readonly path = ENTERPRISE_COMPARE_PATH;
    readonly editions = EDITIONS;
    readonly logos = TOPIC_LOGOS;
    readonly choices = COMPARE_CHOICES;
    readonly steps = COMPARE_STEPS;
    readonly faqs = COMPARE_FAQS;
    readonly links: PagePart[] = COMPARE_GROUPS.map(({ id, name, short, icon }) => ({ id, name: short ?? name, icon }));
    readonly adds = ENTERPRISE_ADDS.map(row => ({ adds: row.adds, features: row.slugs.map(slug => findFeature(slug)!).filter(Boolean) }));

    readonly query = signal('');
    readonly onlyDiffers = signal(false);
    readonly groups = computed(() => {
        const words = this.query().toLowerCase().split(/\s+/).filter(Boolean);
        return COMPARE_GROUPS.map(group => ({
            ...group,
            rows: group.rows.filter(row => (!this.onlyDiffers() || this.differs(row))
                && words.every(word => `${group.name} ${row.label} ${row.hint ?? ''} ${row.open} ${row.enterprise}`.toLowerCase().includes(word))),
        })).filter(group => group.rows.length > 0);
    });

    constructor() {
        inject(SeoService).set({
            title: 'API Maker vs API Maker Enterprise: Every Difference',
            description: 'API Maker, free and open source, beside API Maker Enterprise: databases, languages, AI, security and operations, row by row.',
            path: ENTERPRISE_COMPARE_PATH,
            crumbs: [{ name: 'Enterprise', path: ENTERPRISE.path }, { name: 'Compare', path: ENTERPRISE_COMPARE_PATH }],
            faqs: COMPARE_FAQS,
        });
    }

    differs(row: CompareRow): boolean {
        return row.open !== row.enterprise;
    }

    // The two cells of a row
    cells(row: CompareRow) {
        return [
            { id: 'open', value: row.open, logos: row.logos?.open },
            { id: 'enterprise', value: row.enterprise, logos: row.logos?.enterprise },
        ];
    }

    reset(): void {
        this.query.set('');
        this.onlyDiffers.set(false);
    }

    toTop(): void {
        if (typeof document !== 'undefined') document.body.scrollTop = document.documentElement.scrollTop = 0;
    }

    // Its href stays for a new tab : a plain "#id" would open the home page (<base href="/">)
    jump(event: MouseEvent, id: string): void {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        showPart(id);
    }
}
