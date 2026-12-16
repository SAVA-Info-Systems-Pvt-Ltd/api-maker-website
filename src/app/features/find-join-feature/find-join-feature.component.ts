import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePageComponent } from '../feature-page/feature-page.component';
import { FIND_AND_JOIN_PAGE } from './find-join-feature.content';

@Component({
    selector: 'app-find-join-feature',
    standalone: true,
    imports: [FeaturePageComponent],
    template: '<app-feature-page [feature]="feature"></app-feature-page>',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FindJoinFeatureComponent {
    readonly feature = FIND_AND_JOIN_PAGE;
}
