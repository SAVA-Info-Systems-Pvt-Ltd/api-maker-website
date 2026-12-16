import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePageComponent } from '../feature-page/feature-page.component';
import { SECURE_SANDBOX_PAGE } from './secure-sandbox.content';

@Component({
    selector: 'app-secure-sandbox',
    standalone: true,
    imports: [FeaturePageComponent],
    template: '<app-feature-page [feature]="feature"></app-feature-page>',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SecureSandboxComponent {
    readonly feature = SECURE_SANDBOX_PAGE;
}
