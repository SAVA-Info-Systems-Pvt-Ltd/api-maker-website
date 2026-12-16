import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePageComponent } from '../feature-page/feature-page.component';
import { AUTOMATIC_BACKUPS_PAGE } from './automatic-backups.content';

@Component({
    selector: 'app-automatic-backups',
    standalone: true,
    imports: [FeaturePageComponent],
    template: '<app-feature-page [feature]="feature"></app-feature-page>',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AutomaticBackupsComponent {
    readonly feature = AUTOMATIC_BACKUPS_PAGE;
}
