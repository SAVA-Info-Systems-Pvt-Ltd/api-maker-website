import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePageComponent } from '../feature-page/feature-page.component';
import { TYPESCRIPT_PAGE } from './typescript.content';

@Component({
    selector: 'app-typescript',
    standalone: true,
    imports: [FeaturePageComponent],
    template: '<app-feature-page [feature]="feature"></app-feature-page>',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TypescriptComponent {
    readonly feature = TYPESCRIPT_PAGE;
}
