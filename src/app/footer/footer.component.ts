import { CommonModule } from '@angular/common';
import { Component, HostListener, OnInit, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { OPEN_SOURCE, PUBLISHED } from '../shared/editions';

declare const document: any;

@Component({
    selector: 'app-footer',
    standalone: true,
    imports: [RouterLink, CommonModule],
    templateUrl: './footer.component.html',
    styleUrl: './footer.component.scss'
})
export class FooterComponent implements OnInit {
    year: number;
    showScrollButton: boolean = false;
    // Shown once the source is online (src/app/shared/editions.ts)
    readonly github: string = PUBLISHED.github;
    readonly licenseName = OPEN_SOURCE.licenseName;
    // /open-source never names Enterprise (owner's rule, 16 Dec 2026) : its link is left out there. The footer is made with
    // the page it closes, after the router took the address of that page
    readonly namesEnterprise = !/^\/open-source\b/.test(inject(Router).url);

    constructor() {
        this.year = new Date().getFullYear();
    }

    ngOnInit() {
        this.year = new Date().getFullYear();
    }


    /* start */
    @HostListener('window:scroll', [])
    onWindowScroll() {
        if (window.pageYOffset > 100) {
            this.showScrollButton = true;
        } else {
            this.showScrollButton = false;
        }
    }

    /* End */

    scrollToTop() {
        // Smooth scroll to top functionality
        /* window.scrollTo({ top: 0, behavior: 'smooth' }); */
        document.body.scrollTop = document.documentElement.scrollTop = 0;
    }

}

