import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BUSY_LIMIT, DATA_GB, KEPT_GB, PEAK, PER_DAY, START_LOAD, bestOf, count, fits, gigabytes, peakOf, perSecond, percent } from './server-size';

/** The server a load needs : four sliders, the smallest server which carries it, and how busy each one of the benchmarks would be. */
@Component({
    selector: 'app-server-size',
    standalone: true,
    imports: [RouterLink],
    templateUrl: './server-size.component.html',
    styleUrl: '../calculator.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServerSizeComponent {
    readonly perDaySteps = PER_DAY.length - 1;
    readonly dataSteps = DATA_GB.length - 1;
    readonly peak = PEAK;
    readonly limit = BUSY_LIMIT;
    readonly kept = gigabytes(KEPT_GB);

    readonly perDay = signal(PER_DAY.indexOf(START_LOAD.perDay));
    readonly writes = signal(START_LOAD.writes);
    readonly cached = signal(START_LOAD.cached);
    readonly data = signal(DATA_GB.indexOf(START_LOAD.dataGB));

    readonly load = computed(() => ({ perDay: PER_DAY[this.perDay()], writes: this.writes(), cached: this.cached(), dataGB: DATA_GB[this.data()] }));
    readonly perDayText = computed(() => count(this.load().perDay));
    readonly dataText = computed(() => gigabytes(this.load().dataGB));
    readonly peakText = computed(() => perSecond(peakOf(this.load())));
    readonly fits = computed(() => fits(this.load()));
    readonly best = computed(() => bestOf(this.fits()));
    // Why no server of the list is enough
    readonly short = computed(() => (this.fits().some(f => f.fast) ? 'memory' : 'speed'));

    readonly percent = percent;

    value(event: Event): number {
        return +(event.target as HTMLInputElement).value;
    }

    // A bar is full at 100 % : from there on the server can not follow
    width(busy: number): number {
        return Math.max(1.5, Math.min(100, busy));
    }

    scrollToTop(): void {
        document.body.scrollTop = document.documentElement.scrollTop = 0;
    }
}
