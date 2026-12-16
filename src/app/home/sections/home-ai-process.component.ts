import { ChangeDetectionStrategy, Component } from '@angular/core';

type Who = 'you' | 'ai' | 'am';

interface Stage {
    icon: string;
    title: string;
    text: string;
    who: Who[];
}


/*
 * Home, API Maker + AI : the problem in numbers, then how the work is shared between you, an AI assistant and API Maker
 * in 3 steps (go_to_market.md 10.2). Every API Maker line is a feature of the site : generated APIs and interfaces, the
 * local client (your editor, npm run test), groups, the security report, Git deployment.
 */
@Component({
    selector: 'app-home-ai-process',
    standalone: true,
    imports: [],
    templateUrl: './home-ai-process.component.html',
    styleUrl: './home-ai-process.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeAiProcessComponent {
    // AI-written code today, from the reports themselves. Check a source again before changing a number
    readonly facts = [
        {
            value: '45–70%', text: 'of AI-generated code samples fail security tests',
            source: 'Cloud Security Alliance, 2026',
            url: 'https://labs.cloudsecurityalliance.org/research/csa-research-note-ai-codegen-vulnerability-debt-2026',
        },
        {
            value: '2,000+', text: 'high-impact vulnerabilities in public apps built with AI app builders',
            source: 'Escape, 2025',
            url: 'https://escape.tech/blog/methodology-how-we-discovered-vulnerabilities-apps-built-with-vibe-coding/',
        },
        {
            value: '170', text: 'of 1,645 apps made with one AI app builder left their data open',
            source: 'CVE-2025-48757',
            url: 'https://nvd.nist.gov/vuln/detail/CVE-2025-48757',
        },
    ];

    readonly whoLabel: Record<Who, string> = { you: 'You', ai: 'AI assistant', am: 'API Maker' };
    readonly legend: Who[] = ['you', 'ai', 'am'];

    // How it works in 3 steps (go_to_market.md 10.2) : Connect, Add the logic, Ship it guarded
    readonly stages: Stage[] = [
        {
            icon: 'fa-database', title: 'Connect your data', who: ['am'],
            text: 'Point API Maker at the databases you already have: about 30 secure APIs for every table, with TypeScript '
                + 'interfaces of your schemas. Or bring a Supabase project, with its tables, policies and users.',
        },
        {
            icon: 'fa-lightbulb', title: 'Add the logic', who: ['you', 'ai'],
            text: 'You decide what the product must do. You or your AI assistant write only the business logic: custom APIs, hooks '
                + 'and schedulers in TypeScript, in your own editor.',
        },
        {
            icon: 'fa-shield-halved', title: 'Ship it guarded', who: ['am'],
            text: 'Every call passes its token and groups, your code is checked for data leaks and tested with npm run test, and a '
                + 'Git pull puts it live.',
        },
    ];

}
