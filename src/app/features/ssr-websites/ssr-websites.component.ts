import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePageComponent } from '../feature-page/feature-page.component';
import { SSR_WEBSITES_PAGE } from './ssr-websites.content';

@Component({
    selector: 'app-ssr-websites',
    standalone: true,
    imports: [FeaturePageComponent],
    template: '<app-feature-page [feature]="feature"></app-feature-page>',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SsrWebsitesComponent {
    readonly feature = SSR_WEBSITES_PAGE;
}
