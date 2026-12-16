import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePageComponent } from '../feature-page/feature-page.component';
import { IMPORT_EXPORT_PAGE } from './import-export.content';

@Component({
    selector: 'app-import-export',
    standalone: true,
    imports: [FeaturePageComponent],
    template: '<app-feature-page [feature]="feature"></app-feature-page>',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ImportExportComponent {
    readonly feature = IMPORT_EXPORT_PAGE;
}
