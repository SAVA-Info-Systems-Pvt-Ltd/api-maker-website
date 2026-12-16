import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePageComponent } from '../feature-page/feature-page.component';
import { UTILITY_CLASSES_PAGE } from './utility-classes.content';

@Component({
    selector: 'app-utility-classes',
    standalone: true,
    imports: [FeaturePageComponent],
    template: '<app-feature-page [feature]="feature"></app-feature-page>',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UtilityClassesComponent {
    readonly feature = UTILITY_CLASSES_PAGE;
}
