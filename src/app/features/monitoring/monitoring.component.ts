import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePageComponent } from '../feature-page/feature-page.component';
import { MONITORING_PAGE } from './monitoring.content';

@Component({
    selector: 'app-monitoring',
    standalone: true,
    imports: [FeaturePageComponent],
    template: '<app-feature-page [feature]="feature"></app-feature-page>',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MonitoringComponent {
    readonly feature = MONITORING_PAGE;
}
