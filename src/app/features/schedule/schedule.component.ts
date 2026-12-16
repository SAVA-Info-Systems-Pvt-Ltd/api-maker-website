import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePageComponent } from '../feature-page/feature-page.component';
import { SCHEDULE_PAGE } from './schedule.content';

@Component({
    selector: 'app-schedule',
    standalone: true,
    imports: [FeaturePageComponent],
    template: '<app-feature-page [feature]="feature"></app-feature-page>',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScheduleComponent {
    readonly feature = SCHEDULE_PAGE;
}
