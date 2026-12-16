import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePageComponent } from '../feature-page/feature-page.component';
import { SINGLE_SIGN_PAGE } from './single-sign.content';

@Component({
    selector: 'app-single-sign',
    standalone: true,
    imports: [FeaturePageComponent],
    template: '<app-feature-page [feature]="feature"></app-feature-page>',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SingleSignComponent {
    readonly feature = SINGLE_SIGN_PAGE;
}
