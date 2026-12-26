import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FooterComponent } from '../footer/footer.component';
import { GRIEVANCE_OFFICER } from '../shared/company';
import { SeoService } from '../shared/seo.service';

@Component({
    selector: 'app-privacy',
    standalone: true,
    imports: [FooterComponent, RouterLink],
    templateUrl: './privacy.component.html',
    styleUrl: './privacy.component.scss'
})
export class PrivacyComponent {
    readonly officer = GRIEVANCE_OFFICER;

    constructor() {
        inject(SeoService).set({
            title: 'API Maker Privacy Policy',
            description: "Read API Maker's Privacy Policy to understand how your data is collected, stored, and protected ensuring transparency, security, and compliance.",
            path: '/privacy-policy',
            crumbs: [{ name: 'Privacy Policy', path: '/privacy-policy' }],
        });
    }

    onCardMouseMove(event: MouseEvent): void {
        const card = event.currentTarget as HTMLElement;
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--x', `${event.clientX - rect.left}px`);
        card.style.setProperty('--y', `${event.clientY - rect.top}px`);
    }

    onCardMouseLeave(event: MouseEvent): void {
        const card = event.currentTarget as HTMLElement;
        card.style.removeProperty('--x');
        card.style.removeProperty('--y');
    }

}