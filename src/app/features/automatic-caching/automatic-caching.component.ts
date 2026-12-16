import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePageComponent } from '../feature-page/feature-page.component';
import { AUTOMATIC_CACHING_PAGE } from './automatic-caching.content';

@Component({
    selector: 'app-automatic-caching',
    standalone: true,
    imports: [FeaturePageComponent],
    template: '<app-feature-page [feature]="feature"></app-feature-page>',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AutomaticCachingComponent {
    readonly feature = AUTOMATIC_CACHING_PAGE;
}
