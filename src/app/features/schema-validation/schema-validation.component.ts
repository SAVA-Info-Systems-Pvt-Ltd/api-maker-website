import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePageComponent } from '../feature-page/feature-page.component';
import { SCHEMA_VALIDATION_PAGE } from './schema-validation.content';

@Component({
    selector: 'app-schema-validation',
    standalone: true,
    imports: [FeaturePageComponent],
    template: '<app-feature-page [feature]="feature"></app-feature-page>',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SchemaValidationComponent {
    readonly feature = SCHEMA_VALIDATION_PAGE;
}
