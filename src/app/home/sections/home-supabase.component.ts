import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PACKAGES } from '../../shared/editions';
import { SUPABASE_NUMBERS as NUM } from '../../shared/supabase-numbers';

/*
 * Your Supabase app, on your own server : the drop-in replacement, right under the hero. The six APIs of Supabase API Maker
 * answers on the same paths, each with its page ; the move and the way back, as commands ; and what the two servers of the
 * benchmark used at rest. The whole picture is /supabase-alternative (src/app/topic-pages/supabase-alternative.content.ts).
 *
 * The numbers come from shared/supabase-numbers.ts, written by build-work/llms.ts : the home page loads none of the data of
 * the benchmark. What was measured is said beside them : whole servers, API Maker with its own APIs.
 */

// The widths of the two bars of memory, from the same numbers as their words
const megabytes = (text: string): number => Number(text.replace(/[^0-9.]/g, ''));
const MEMORY_US = megabytes(NUM.memoryUs);
const MEMORY_THEM = megabytes(NUM.memoryThem);

@Component({
    selector: 'app-home-supabase',
    standalone: true,
    imports: [RouterLink],
    templateUrl: './home-supabase.component.html',
    styleUrl: './home-supabase.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeSupabaseComponent {
    readonly apis = [
        { icon: 'fa-table', name: 'Database REST', path: '/rest/v1', text: 'Selects, embeds, filters and RPC, under your Row Level Security', link: '/supabase-alternative/rest-api' },
        { icon: 'fa-user-lock', name: 'Auth', path: '/auth/v1', text: 'The same users and passwords, OAuth, SAML, passkeys, MFA', link: '/supabase-alternative/auth' },
        { icon: 'fa-folder-open', name: 'Storage', path: '/storage/v1', text: 'Buckets, signed URLs, image sizes, the S3 protocol', link: '/supabase-alternative/storage' },
        { icon: 'fa-tower-broadcast', name: 'Realtime', path: '/realtime/v1', text: 'Database changes, broadcast and presence', link: '/supabase-alternative/realtime' },
        { icon: 'fa-bolt', name: 'Edge Functions', path: '/functions/v1', text: 'Your functions as they are, in Deno', link: '/supabase-alternative/edge-functions' },
        { icon: 'fa-diagram-project', name: 'GraphQL', path: '/graphql/v1', text: 'pg_graphql, as the role of the caller', link: '/supabase-alternative/graphql' },
    ];

    readonly moves = [
        { say: 'The client, and the engine of your computer', command: `npm install ${PACKAGES.client}` },
        { say: 'A restore point, then a copy of your project', command: 'npx api-maker supabase import' },
        { say: 'Your app runs on API Maker', command: 'npx api-maker dev' },
        { say: 'Changed your mind? Back to Supabase, as it was', command: 'npx api-maker supabase restore' },
    ];

    readonly memory = [
        { who: 'Supabase, self-hosted', value: NUM.memoryThem, share: 100, us: false },
        { who: 'API Maker', value: NUM.memoryUs, share: Math.round((MEMORY_US / MEMORY_THEM) * 100), us: true },
    ];

    readonly measured = `The whole server at rest, on ${NUM.date}: two identical servers of ${NUM.vcpus} vCPUs, each product with what it needs to run.`;

    scrollToTop(): void {
        document.body.scrollTop = document.documentElement.scrollTop = 0;
    }
}
