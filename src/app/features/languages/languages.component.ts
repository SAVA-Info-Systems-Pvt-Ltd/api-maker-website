import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePageComponent } from '../feature-page/feature-page.component';
import { LANGUAGES_PAGE } from './languages.content';

@Component({
    selector: 'app-languages',
    standalone: true,
    imports: [FeaturePageComponent],
    template: '<app-feature-page [feature]="feature"></app-feature-page>',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LanguagesComponent {
    readonly feature = LANGUAGES_PAGE;
}
