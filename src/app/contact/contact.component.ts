import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, PLATFORM_ID, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FooterComponent } from '../footer/footer.component';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { UserService } from '../user.service';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { AnalyticsService } from '../shared/analytics.service';
import { GRIEVANCE_OFFICER } from '../shared/company';
import { SeoService } from '../shared/seo.service';

type SendState = 'idle' | 'sending' | 'sent' | 'failed';

@Component({
    selector: 'app-contact',
    standalone: true,
    imports: [FooterComponent, FormsModule],
    templateUrl: './contact.component.html',
    styleUrl: './contact.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactComponent {
    private readonly cdr = inject(ChangeDetectorRef);
    private readonly analytics = inject(AnalyticsService);

    mapUrl: SafeResourceUrl;
    state: SendState = 'idle';
    readonly officer = GRIEVANCE_OFFICER;
    readonly officerCall = `tel:${GRIEVANCE_OFFICER.phone.replace(/ /g, '')}`;

    // A topic fills the subject, which stays editable
    readonly topics: [string, string][] = [
        ['fa-regular fa-calendar-check', 'Book a demo'],
        ['fa-solid fa-tags', 'API Maker Enterprise'],
        ['fa-solid fa-life-ring', 'Technical help'],
        ['fa-regular fa-handshake', 'Partnership'],
    ];

    // "How did you hear about us ?" : what no address says (a friend, a talk, an AI answer read elsewhere). Optional.
    readonly heardOptions = [
        'Google or another search', 'ChatGPT, Claude or another AI assistant', 'YouTube', 'GitHub', 'LinkedIn', 'X (Twitter)',
        'Reddit', 'A cloud marketplace', 'An ad', 'A friend or colleague', 'Somewhere else',
    ];
    heard = '';

    userData = {
        name: '',
        email: '',
        companyname: '',
        mobile: '',
        subject: '',
        message: '',
    };

    constructor(
        private UserService: UserService,
        private sanitizer: DomSanitizer,
    ) {
        inject(SeoService).set({
            title: 'Contact API Maker – Questions, Feedback and Partnerships',
            description: "Get in touch with the API Maker team — whether you have questions, feedback, or partnership ideas, we're here to help.",
            path: '/contact',
            crumbs: [{ name: 'Contact', path: '/contact' }],
            jsonLd: [{
                '@type': 'ContactPage',
                '@id': 'https://apimaker.dev/contact#contactpage',
                url: 'https://apimaker.dev/contact',
                name: 'Contact API Maker',
                mainEntity: { '@id': 'https://apimaker.dev/#contact-person' },
                about: { '@id': 'https://apimaker.dev/#organization' },
            }],
        });

        // /contact#grievance, which the policies link : the router does not scroll to a fragment by itself
        const browser = isPlatformBrowser(inject(PLATFORM_ID));
        inject(ActivatedRoute).fragment.pipe(takeUntilDestroyed()).subscribe(id => {
            if (browser && id) setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'instant', block: 'start' }), 250);
        });

        this.mapUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
            'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3671.488!2d72.5600276!3d23.0856194!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395e8347a8c91d27%3A0x4395e744a3829814!2sAPI%20Maker%C2%AE%20%E2%80%94%20New%20era%20of%20backend%20begins...!5e0!3m2!1sen!2sin!4v1718000000000!5m2!1sen!2sin'
        );
    }

    pickTopic(topic: string): void {
        this.userData.subject = topic;
    }

    submitForm(form: NgForm): void {
        if (form.invalid || this.state === 'sending') return;
        this.state = 'sending';
        // Google Analytics gets the topic of the message, never what the visitor typed : a subject of their own is "other"
        const topic = this.topics.some(([, name]) => name === this.userData.subject) ? this.userData.subject : 'other';
        const heard = this.heard;
        // The team reads with the message where its writer came from
        const about = [heard && `Heard of us : ${heard}`, this.analytics.sourceNote()].filter(Boolean).join('\n');
        const data = { ...this.userData, message: about ? `${this.userData.message}\n\n--\n${about}` : this.userData.message };
        this.UserService.addUser(data).subscribe({
            next: () => {
                this.state = 'sent';
                form.resetForm();
                this.heard = '';
                this.cdr.markForCheck();
                this.analytics.event('contact_form_submit', { form_topic: topic, heard_from: heard });
            },
            error: error => {
                console.error('Error sending the contact form:', error);
                this.state = 'failed';
                this.cdr.markForCheck();
                this.analytics.event('contact_form_error', { form_topic: topic });
            },
        });
    }

    sendAnother(): void {
        this.state = 'idle';
    }
}
