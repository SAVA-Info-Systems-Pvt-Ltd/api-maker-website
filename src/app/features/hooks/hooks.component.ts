import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePageComponent } from '../feature-page/feature-page.component';
import { HOOKS_PAGE } from './hooks.content';

@Component({
    selector: 'app-hooks',
    standalone: true,
    imports: [FeaturePageComponent],
    template: '<app-feature-page [feature]="feature"></app-feature-page>',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HooksComponent {
    readonly feature = HOOKS_PAGE;
}
