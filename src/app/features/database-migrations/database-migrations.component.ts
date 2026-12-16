import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePageComponent } from '../feature-page/feature-page.component';
import { DATABASE_MIGRATIONS_PAGE } from './database-migrations.content';

@Component({
    selector: 'app-database-migrations',
    standalone: true,
    imports: [FeaturePageComponent],
    template: '<app-feature-page [feature]="feature"></app-feature-page>',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DatabaseMigrationsComponent {
    readonly feature = DATABASE_MIGRATIONS_PAGE;
}
