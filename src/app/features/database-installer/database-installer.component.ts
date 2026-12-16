import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePageComponent } from '../feature-page/feature-page.component';
import { DATABASE_INSTALLER_PAGE } from './database-installer.content';

@Component({
    selector: 'app-database-installer',
    standalone: true,
    imports: [FeaturePageComponent],
    template: '<app-feature-page [feature]="feature"></app-feature-page>',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DatabaseInstallerComponent {
    readonly feature = DATABASE_INSTALLER_PAGE;
}
