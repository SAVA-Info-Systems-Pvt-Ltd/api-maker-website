import { CommonModule } from '@angular/common';
import { Component, HostListener, OnInit, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { GITHUB, GITHUB_REPOS, OPEN_SOURCE } from '../shared/editions';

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
    // The three public repositories (src/app/shared/editions.ts)
    readonly github: string = GITHUB.org;
    // « Star on GitHub » always opens the repository of the engine : an organization cannot be given a star
    readonly engineRepo: string = GITHUB.engine;
    readonly repos = GITHUB_REPOS;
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

