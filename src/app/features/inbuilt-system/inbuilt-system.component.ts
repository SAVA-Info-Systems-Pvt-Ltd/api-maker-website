import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePageComponent } from '../feature-page/feature-page.component';
import { INBUILT_SYSTEM_PAGE } from './inbuilt-system.content';

@Component({
    selector: 'app-inbuilt-system',
    standalone: true,
    imports: [FeaturePageComponent],
    template: '<app-feature-page [feature]="feature"></app-feature-page>',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InbuiltSystemComponent {
    readonly feature = INBUILT_SYSTEM_PAGE;
}
