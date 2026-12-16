import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePageComponent } from '../feature-page/feature-page.component';
import { WEBSOCKETS_PAGE } from './websockets.content';

@Component({
    selector: 'app-websockets',
    standalone: true,
    imports: [FeaturePageComponent],
    template: '<app-feature-page [feature]="feature"></app-feature-page>',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WebsocketsComponent {
    readonly feature = WEBSOCKETS_PAGE;
}
