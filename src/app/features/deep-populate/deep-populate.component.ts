import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePageComponent } from '../feature-page/feature-page.component';
import { DEEP_POPULATE_PAGE } from './deep-populate.content';

@Component({
    selector: 'app-deep-populate',
    standalone: true,
    imports: [FeaturePageComponent],
    template: '<app-feature-page [feature]="feature"></app-feature-page>',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeepPopulateComponent {
    readonly feature = DEEP_POPULATE_PAGE;
}
