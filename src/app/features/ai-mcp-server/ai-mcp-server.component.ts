import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePageComponent } from '../feature-page/feature-page.component';
import { AI_MCP_SERVER_PAGE } from './ai-mcp-server.content';

@Component({
    selector: 'app-ai-mcp-server',
    standalone: true,
    imports: [FeaturePageComponent],
    template: '<app-feature-page [feature]="feature"></app-feature-page>',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AiMcpServerComponent {
    readonly feature = AI_MCP_SERVER_PAGE;
}
