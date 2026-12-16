import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePageComponent } from '../feature-page/feature-page.component';
import { INDEX_MAKER_PAGE } from './index-maker.content';

@Component({
    selector: 'app-index-maker',
    standalone: true,
    imports: [FeaturePageComponent],
    template: '<app-feature-page [feature]="feature"></app-feature-page>',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IndexMakerComponent {
    readonly feature = INDEX_MAKER_PAGE;
}
