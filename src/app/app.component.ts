import { CommonModule, DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Component, inject, AfterViewInit, NgZone, PLATFORM_ID } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { environment } from './environments/environment';
import { NavbarComponent } from './navbar/navbar.component';
import { AnalyticsService } from './shared/analytics.service';
import { manageCssAnimations } from './shared/css-animations';


@Component({
    selector: 'app-root',
    standalone: true,
    imports: [
        NavbarComponent,
        CommonModule,
    ],
    templateUrl: './app.component.html',
    styleUrl: './app.component.scss'
})
export class AppComponent implements AfterViewInit {
    private doc = inject(DOCUMENT);
    private platformId = inject(PLATFORM_ID);
    private ngZone = inject(NgZone);

    // Title, description, canonical URL and structured data : each page sets its own (shared/seo.service.ts)
    constructor(public router: Router) {
        // Google Analytics events of every page (shared/analytics.service.ts)
        inject(AnalyticsService).start();
        this.router.events.pipe(
            filter(value => value instanceof NavigationEnd),
        ).subscribe((event: any) => {
            if (environment.reloadPageOnNavigate) {
                if (event.id === 1) return;
                window.location.reload();
            } else {
                setTimeout(() => this.injectCopyButtons(), 200);
            }
        });
    }

    ngAfterViewInit() {
        const win = this.doc.defaultView as any;
        if (win && typeof win.amHidePreloader === 'function') {
            win.amHidePreloader();
        }
        this.startCopyButtonObserver();
        // Looping CSS animations : fewer frames, none out of view. Outside Angular, they need no change detection
        if (isPlatformBrowser(this.platformId)) this.ngZone.runOutsideAngular(() => manageCssAnimations(this.doc));
    }

    private startCopyButtonObserver(): void {
        if (!isPlatformBrowser(this.platformId)) return;

        this.injectCopyButtons();
        this.injectMarkdownCodeBlocks();
        this.wrapTablesForScroll();
        const observer = new MutationObserver(() => {
            this.injectCopyButtons();
            this.injectMarkdownCodeBlocks();
            this.wrapTablesForScroll();
        });
        observer.observe(this.doc.body, { childList: true, subtree: true });
    }

    private injectCopyButtons(): void {
        const boxes = this.doc.querySelectorAll<HTMLElement>('.inner-browser-box');
        boxes.forEach(box => {
            if (box.classList.contains('no-copy-btn')) return;
            if (box.querySelector('.browser-copy-btn')) return;
            const header = box.querySelector<HTMLElement>('.browser-header');
            const code = box.querySelector<HTMLElement>('.browser-code-cnt pre code');
            if (!header || !code) return;

            const btn = this.doc.createElement('button');
            btn.className = 'browser-copy-btn';
            btn.innerHTML = '<i class="fas fa-copy"></i>';
            btn.title = 'Copy code';
            btn.addEventListener('click', () => {
                const text = code.innerText;
                navigator.clipboard.writeText(text).then(() => {
                    btn.innerHTML = '<i class="fas fa-check"></i>';
                    setTimeout(() => { btn.innerHTML = '<i class="fas fa-copy"></i>'; }, 1800);
                }).catch(() => {
                    const ta = this.doc.createElement('textarea');
                    ta.value = text;
                    ta.style.position = 'fixed';
                    ta.style.opacity = '0';
                    this.doc.body.appendChild(ta);
                    ta.select();
                    this.doc.execCommand('copy');
                    this.doc.body.removeChild(ta);
                    btn.innerHTML = '<i class="fas fa-check"></i>';
                    setTimeout(() => { btn.innerHTML = '<i class="fas fa-copy"></i>'; }, 1800);
                });
            });
            header.appendChild(btn);
        });
    }

    private injectMarkdownCodeBlocks(): void {
        const preTags = this.doc.querySelectorAll<HTMLElement>(
            '.inner-mid-section markdown pre, .inner-mid-section .markdown-body pre'
        );
        preTags.forEach(pre => {
            const code = pre.querySelector<HTMLElement>('code');
            if (!code) return;

            // Apply JSON syntax highlighting once
            if (!pre.dataset['highlighted']) {
                pre.dataset['highlighted'] = '1';
                this.applyJsonHighlighting(code);
            }

            // Add copy button if not already there
            if (pre.querySelector('.md-copy-btn')) return;
            const rawText = code.innerText;
            const btn = this.doc.createElement('button');
            btn.className = 'md-copy-btn';
            btn.innerHTML = '<i class="fas fa-copy"></i>';
            btn.title = 'Copy code';
            btn.addEventListener('click', () => {
                navigator.clipboard.writeText(rawText).then(() => {
                    btn.innerHTML = '<i class="fas fa-check"></i>';
                    setTimeout(() => { btn.innerHTML = '<i class="fas fa-copy"></i>'; }, 1800);
                }).catch(() => {
                    const ta = this.doc.createElement('textarea');
                    ta.value = rawText;
                    ta.style.position = 'fixed';
                    ta.style.opacity = '0';
                    this.doc.body.appendChild(ta);
                    ta.select();
                    this.doc.execCommand('copy');
                    this.doc.body.removeChild(ta);
                    btn.innerHTML = '<i class="fas fa-check"></i>';
                    setTimeout(() => { btn.innerHTML = '<i class="fas fa-copy"></i>'; }, 1800);
                });
            });
            pre.appendChild(btn);
        });
    }

    private wrapTablesForScroll(): void {
        const tables = this.doc.querySelectorAll<HTMLElement>(
            '.inner-mid-section table:not([data-scrollwrap])'
        );
        tables.forEach(table => {
            table.setAttribute('data-scrollwrap', '1');
            const wrapper = this.doc.createElement('div');
            wrapper.className = 'table-scroll-wrapper';
            table.parentNode!.insertBefore(wrapper, table);
            wrapper.appendChild(table);
        });
    }

    private applyJsonHighlighting(code: HTMLElement): void {
        const text = code.textContent ?? '';
        // Highlight JSON keys (green) and string/bool/number values (orange)
        const highlighted = text.replace(
            /("(?:[^"\\]|\\.)*")(\s*:)|("(?:[^"\\]|\\.)*")|(true|false|null)|(-?\d+(?:\.\d+)?)/g,
            (_m, key, colon, strVal, boolNull, num) => {
                if (key && colon) return `<span class="key">${key}</span>${colon}`;
                if (strVal)       return `<span class="val">${strVal}</span>`;
                if (boolNull)     return `<span class="val">${boolNull}</span>`;
                if (num)          return `<span class="val">${num}</span>`;
                return _m;
            }
        );
        code.innerHTML = highlighted;
    }
}
