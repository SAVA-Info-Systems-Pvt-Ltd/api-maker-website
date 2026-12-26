import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FooterComponent } from '../footer/footer.component';
import { GRIEVANCE_OFFICER, REFUND_POLICY_URL } from '../shared/company';
import { SeoService } from '../shared/seo.service';

@Component({
    selector: 'app-terms',
    standalone: true,
    imports: [FooterComponent, RouterLink],
    templateUrl: './terms.component.html',
    styleUrl: './terms.component.scss'
})
export class TermsComponent {
    readonly officer = GRIEVANCE_OFFICER;
    readonly refundPolicy = REFUND_POLICY_URL;

    constructor() {
        inject(SeoService).set({
            title: 'API Maker Terms of Service – Your Rights and Responsibilities',
            description: "Review API Maker's Terms of Service covering software licensing, usage rights, account responsibilities, and legal protections for users and developers.",
            path: '/terms',
            crumbs: [{ name: 'Terms of Service', path: '/terms' }],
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