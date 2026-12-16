import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePageComponent } from '../feature-page/feature-page.component';
import { MASTER_SAVE_PAGE } from './master-save.content';

@Component({
    selector: 'app-master-save',
    standalone: true,
    imports: [FeaturePageComponent],
    template: '<app-feature-page [feature]="feature"></app-feature-page>',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MasterSaveComponent {
    readonly feature = MASTER_SAVE_PAGE;
}
