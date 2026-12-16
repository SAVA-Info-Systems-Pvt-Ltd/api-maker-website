import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePageComponent } from '../feature-page/feature-page.component';
import { INBUILT_TESTING_PAGE } from './inbuilt-testing.content';

@Component({
    selector: 'app-inbuilt-testing',
    standalone: true,
    imports: [FeaturePageComponent],
    template: '<app-feature-page [feature]="feature"></app-feature-page>',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InbuiltTestingComponent {
    readonly feature = INBUILT_TESTING_PAGE;
}
