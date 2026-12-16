import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePageComponent } from '../feature-page/feature-page.component';
import { RATE_LIMITING_PAGE } from './rate-limiting.content';

@Component({
    selector: 'app-rate-limiting',
    standalone: true,
    imports: [FeaturePageComponent],
    template: '<app-feature-page [feature]="feature"></app-feature-page>',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RateLimitingComponent {
    readonly feature = RATE_LIMITING_PAGE;
}
