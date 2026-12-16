import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePageComponent } from '../feature-page/feature-page.component';
import { MULTI_TENANT_PAGE } from './multi-tenant.content';

@Component({
    selector: 'app-multi-tenant',
    standalone: true,
    imports: [FeaturePageComponent],
    template: '<app-feature-page [feature]="feature"></app-feature-page>',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MultiTenantComponent {
    readonly feature = MULTI_TENANT_PAGE;
}
