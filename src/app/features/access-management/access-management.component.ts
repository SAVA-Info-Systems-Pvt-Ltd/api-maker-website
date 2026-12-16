import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePageComponent } from '../feature-page/feature-page.component';
import { ACCESS_MANAGEMENT_PAGE } from './access-management.content';

@Component({
    selector: 'app-access-management',
    standalone: true,
    imports: [FeaturePageComponent],
    template: '<app-feature-page [feature]="feature"></app-feature-page>',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccessManagementComponent {
    readonly feature = ACCESS_MANAGEMENT_PAGE;
}
