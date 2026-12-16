import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePageComponent } from '../feature-page/feature-page.component';
import { INTERNATIONALIZATION_PAGE } from './internationalization.content';

@Component({
    selector: 'app-internationalization',
    standalone: true,
    imports: [FeaturePageComponent],
    template: '<app-feature-page [feature]="feature"></app-feature-page>',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InternationalizationComponent {
    readonly feature = INTERNATIONALIZATION_PAGE;
}
