import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePageComponent } from '../feature-page/feature-page.component';
import { EVENTS_MANAGEMENT_PAGE } from './events-management.content';

@Component({
    selector: 'app-events-management',
    standalone: true,
    imports: [FeaturePageComponent],
    template: '<app-feature-page [feature]="feature"></app-feature-page>',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EventsManagementComponent {
    readonly feature = EVENTS_MANAGEMENT_PAGE;
}
