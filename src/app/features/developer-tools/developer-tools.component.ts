import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePageComponent } from '../feature-page/feature-page.component';
import { DEVELOPER_TOOLS_PAGE } from './developer-tools.content';

@Component({
    selector: 'app-developer-tools',
    standalone: true,
    imports: [FeaturePageComponent],
    template: '<app-feature-page [feature]="feature"></app-feature-page>',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeveloperToolsComponent {
    readonly feature = DEVELOPER_TOOLS_PAGE;
}
