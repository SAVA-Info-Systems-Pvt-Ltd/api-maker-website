import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

interface Audience {
    id: 'supabase' | 'agencies' | 'enterprise';
    icon: string;
    who: string;
    title: string;
    points: string[];
    cta: { text: string; href?: string; link?: string };
}

/*
 * Home, three doors : the apps which come from Supabase (often made with an AI app builder), then the two kinds of teams of
 * go_to_market.md, section 7. Every point is a feature of the site : the move (/supabase-alternative/migrate), generated
 * APIs, groups and hooks (/access-management, /hooks), the security report and its print, test coverage (/inbuilt-testing),
 * auth providers (/single-sign). The first two are the open source API Maker ; the third is API Maker Enterprise,
 * which is sold on the marketplaces of the clouds only (/enterprise).
 */
@Component({
    selector: 'app-home-audiences',
    standalone: true,
    imports: [RouterLink],
    templateUrl: './home-audiences.component.html',
    styleUrl: './home-audiences.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeAudiencesComponent {
    readonly audiences: Audience[] = [
        {
            id: 'supabase', icon: 'fa-wand-magic-sparkles', who: 'For vibe coders and Supabase apps',
            title: 'Keep your app. Own its backend.',
            points: [
                'An app made with Lovable, Bolt, v0 or Cursor on Supabase keeps its code: one import changes.',
                'Its tables, policies, users and Edge Functions come along: one command for a local project, a dump for a hosted one.',
                'No bill per user, per request or per gigabyte. You pay for your server.',
                'Add your own APIs, hooks, schedulers and WebSockets beside it when the app grows.',
            ],
            cta: { text: 'Move from Supabase', link: '/supabase-alternative/migrate' },
        },
        {
            id: 'agencies', icon: 'fa-people-group', who: 'For software agencies and IT companies',
            title: 'Deliver at AI speed. Keep the margin.',
            points: [
                'Every table of your client\'s database gets secure APIs. Your team writes only what is unique to the project.',
                'Juniors and their AI assistants write the logic. API Maker enforces the rest: tokens, groups, validation, leak checks.',
                'Hand over a security report and test coverage with every project.',
                'Free and open source: no license per client, per server or per user.',
            ],
            cta: { text: 'Book a demo for your team', href: 'https://calendly.com/apimaker/api_maker_demo' },
        },
        {
            id: 'enterprise', icon: 'fa-building-shield', who: 'For enterprise IT',
            title: 'Open your data to new apps and AI. Safely.',
            points: [
                'Secure APIs on the Oracle, SQL Server, MongoDB or PostgreSQL you already run. Nothing to migrate.',
                'Groups decide the APIs, tables and fields of each app. Hooks keep each person to their own rows.',
                'Automatic backups, rate limits, analytics and AI tools in the panel, with your own keys.',
                'On AWS, Google Cloud and Azure Marketplace, on the cloud bill you already have.',
            ],
            cta: { text: 'See API Maker Enterprise', link: '/enterprise' },
        },
    ];
}
