import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePageComponent } from '../feature-page/feature-page.component';
import { SECURITY_PAGE } from './security.content';

@Component({
    selector: 'app-security',
    standalone: true,
    imports: [FeaturePageComponent],
    template: '<app-feature-page [feature]="feature"></app-feature-page>',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SecurityComponent {
    readonly feature = SECURITY_PAGE;
}
