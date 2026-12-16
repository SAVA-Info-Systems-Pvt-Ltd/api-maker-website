import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePageComponent } from '../feature-page/feature-page.component';
import { AI_ASSISTANT_PAGE } from './ai-assistant.content';

@Component({
    selector: 'app-ai-assistant',
    standalone: true,
    imports: [FeaturePageComponent],
    template: '<app-feature-page [feature]="feature"></app-feature-page>',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AiAssistantComponent {
    readonly feature = AI_ASSISTANT_PAGE;
}
