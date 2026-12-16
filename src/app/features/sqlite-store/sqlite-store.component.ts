import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePageComponent } from '../feature-page/feature-page.component';
import { SQLITE_STORE_PAGE } from './sqlite-store.content';

@Component({
    selector: 'app-sqlite-store',
    standalone: true,
    imports: [FeaturePageComponent],
    template: '<app-feature-page [feature]="feature"></app-feature-page>',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SqliteStoreComponent {
    readonly feature = SQLITE_STORE_PAGE;
}
