import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Input, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FeatureToken, codeLangOf, highlightCode } from '../../features/feature-page/feature-code';
import { ScreenComponent } from './screen.component';
import type { WalkCode, WalkStep } from './walk.types';

type CodeView = WalkCode & { lines: FeatureToken[][]; id: number };
type StepView = Omit<WalkStep, 'code'> & { code: CodeView[] };

// Numbered steps with what the reader sees at each one : a screen, a request and its answer, or both
@Component({
    selector: 'app-walk',
    standalone: true,
    imports: [RouterLink, ScreenComponent],
    templateUrl: './walk.component.html',
    styleUrls: ['./walk.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WalkComponent {
    views: StepView[] = [];
    copied = -1;
    private readonly cdr = inject(ChangeDetectorRef);
    private timer: ReturnType<typeof setTimeout> | undefined;

    @Input({ required: true }) set steps(steps: WalkStep[]) {
        let id = 0;
        this.copied = -1;
        this.views = steps.map(step => ({
            ...step,
            code: (step.code ?? []).map(code => ({ ...code, lines: highlightCode(code.code, code.lang ?? codeLangOf(code.file)), id: id++ })),
        }));
    }

    toTop(): void {
        document.body.scrollTop = document.documentElement.scrollTop = 0;
    }

    copy(code: string, id: number): void {
        navigator.clipboard?.writeText(code).then(() => {
            this.copied = id;
            this.cdr.markForCheck();
            clearTimeout(this.timer);
            this.timer = setTimeout(() => {
                this.copied = -1;
                this.cdr.markForCheck();
            }, 1600);
        }, () => undefined);
    }
}
