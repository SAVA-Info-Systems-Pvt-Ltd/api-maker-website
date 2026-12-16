import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePageComponent } from '../feature-page/feature-page.component';
import { GIT_DEPLOYMENT_PAGE } from './git-deployment.content';

@Component({
    selector: 'app-git-deployment',
    standalone: true,
    imports: [FeaturePageComponent],
    template: '<app-feature-page [feature]="feature"></app-feature-page>',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GitDeploymentComponent {
    readonly feature = GIT_DEPLOYMENT_PAGE;
}
