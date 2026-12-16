import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePageComponent } from '../feature-page/feature-page.component';
import { CUSTOM_API_PAGE } from './custom-api.content';

@Component({
    selector: 'app-custom-api',
    standalone: true,
    imports: [FeaturePageComponent],
    template: '<app-feature-page [feature]="feature"></app-feature-page>',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomApiComponent {
    readonly feature = CUSTOM_API_PAGE;
}
