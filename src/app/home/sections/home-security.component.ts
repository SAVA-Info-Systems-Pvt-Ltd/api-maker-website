import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

type Severity = 'critical' | 'high' | 'medium';

interface Finding {
    sev: Severity;
    title: string;
    prepared: string; // what the report offers on the first scan
    preparedIcon: string;
    status: 'fixed' | 'skipped';
    how: string;      // how it ended
    proof?: { request: string; before: string; after: string };
}

interface ReportState {
    score: number;
    grade: string;
    label: string;
    open: number;
    fixed: number;
    skipped: number;
}

// Circumference of the score ring (r = 52)
const RING = 2 * Math.PI * 52;

/*
 * Home : API security enforced by the engine. API Maker reads the code and settings of an account, prepares a
 * report and the actions that fix its data leaks. The card is the story of the /api-security-report page (the shop
 * account, its four findings with their real titles, 62 C to 100 A : 100 - 20 - 10 - 4 - 4), the categories are the
 * ones of the report in the admin panel.
 */
@Component({
    selector: 'app-home-security',
    standalone: true,
    imports: [RouterLink],
    templateUrl: './home-security.component.html',
    styleUrl: './home-security.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeSecurityComponent {
    readonly steps = [
        {
            icon: 'fa-magnifying-glass-chart', title: 'Checks your code',
            text: 'Groups, API users, auth providers, settings and every piece of code. Nothing runs, and nothing changes until '
                + 'you choose.',
        },
        {
            icon: 'fa-file-shield', title: 'Prepares the report',
            text: 'A score out of 100 and a grade from A to F. A leak of rows comes with the request that proves it.',
        },
        {
            icon: 'fa-wand-magic-sparkles', title: 'Prepares the actions',
            text: 'A row scoping pre-hook, a column in the token, a person token required, revoked grants: many findings are fixed in '
                + 'one click, and you see the code first.',
        },
        {
            icon: 'fa-robot', title: 'Keeps watching',
            text: 'While your local client is connected, changes are scanned on their own and the report is committed to Git, where '
                + 'your AI assistant reads it.',
        },
    ];

    readonly findings: Finding[] = [
        {
            sev: 'critical', title: '"orders" is not scoped to the rows of the caller',
            prepared: 'Add a row scoping pre-hook', preparedIcon: 'fa-wand-magic-sparkles',
            status: 'fixed', how: 'Pre-hook installed in one click',
            proof: {
                request: 'GET …/shop/main/orders with the token of alice',
                before: 'the orders of every customer',
                after: 'her 2 orders only',
            },
        },
        {
            sev: 'high', title: 'Group "Shop App" grants sensitive system APIs',
            prepared: 'Revoke these system APIs', preparedIcon: 'fa-wand-magic-sparkles',
            status: 'fixed', how: 'Grant revoked in one click',
        },
        {
            sev: 'medium', title: 'Tokens of "app_users" live 90 days',
            prepared: 'In report.md for your AI assistant', preparedIcon: 'fa-robot',
            status: 'fixed', how: 'Shortened by your AI assistant, seen by the automatic scan',
        },
        {
            sev: 'medium', title: '"products" is not scoped to the rows of the caller',
            prepared: 'Skip the finding', preparedIcon: 'fa-forward',
            status: 'skipped', how: 'Reference data: every customer sees every product',
        },
    ];

    readonly checks = [
        { icon: 'fa-user-lock', title: 'Row gate', question: 'Are persons limited to their own rows?' },
        { icon: 'fa-globe', title: 'Public access', question: 'Which APIs answer without any token?' },
        { icon: 'fa-file-code', title: 'Code', question: 'What does the code itself leak?' },
        { icon: 'fa-door-open', title: 'API gate', question: 'What do the groups let the API users call?' },
        { icon: 'fa-id-badge', title: 'Auth providers', question: 'Are the tokens of the persons made safely?' },
        { icon: 'fa-broom', title: 'Hygiene', question: 'Loose ends which hide the real problems' },
    ];

    readonly severityLabel: Record<Severity, string> = { critical: 'Critical', high: 'High', medium: 'Medium' };

    private readonly first: ReportState = { score: 62, grade: 'C', label: 'Needs attention', open: 4, fixed: 0, skipped: 0 };
    private readonly fixed: ReportState = { score: 100, grade: 'A', label: 'Well protected', open: 0, fixed: 3, skipped: 1 };

    readonly after = signal(false);
    readonly view = computed(() => this.after() ? this.fixed : this.first);
    readonly ringLength = RING;
    readonly ringOffset = computed(() => RING * (1 - this.view().score / 100));

    show(after: boolean): void {
        this.after.set(after);
    }
}
