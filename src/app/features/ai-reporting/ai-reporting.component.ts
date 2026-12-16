import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePageComponent } from '../feature-page/feature-page.component';
import { AI_REPORTING_PAGE } from './ai-reporting.content';

@Component({
    selector: 'app-ai-reporting',
    standalone: true,
    imports: [FeaturePageComponent],
    template: '<app-feature-page [feature]="feature"></app-feature-page>',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AiReportingComponent {
    readonly feature = AI_REPORTING_PAGE;
}
