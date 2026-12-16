import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePageComponent } from '../feature-page/feature-page.component';
import { API_SECURITY_REPORT_PAGE } from './api-security-report.content';

@Component({
    selector: 'app-api-security-report',
    standalone: true,
    imports: [FeaturePageComponent],
    template: '<app-feature-page [feature]="feature"></app-feature-page>',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApiSecurityReportComponent {
    readonly feature = API_SECURITY_REPORT_PAGE;
}
