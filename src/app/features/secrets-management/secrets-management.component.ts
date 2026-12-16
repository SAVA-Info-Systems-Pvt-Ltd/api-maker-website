import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePageComponent } from '../feature-page/feature-page.component';
import { SECRETS_MANAGEMENT_PAGE } from './secrets-management.content';

@Component({
    selector: 'app-secrets-management',
    standalone: true,
    imports: [FeaturePageComponent],
    template: '<app-feature-page [feature]="feature"></app-feature-page>',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SecretsManagementComponent {
    readonly feature = SECRETS_MANAGEMENT_PAGE;
}
