import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

export interface FactTable {
    rowTitle: string;           // head of the first column
    columns: string[];
    rows: { label: string; values: string[] }[];
    code?: number[];            // the columns (0 : the first after the labels) which hold code
}

/** A table of facts on a feature page : on a phone each row becomes a block. The colors are those of the page around it (--fx-*). */
@Component({
    selector: 'app-fact-table',
    standalone: true,
    template: `
        <div class="ft">
            <!-- data-scrollwrap : the app must not move this table into a scroll box of its own -->
            <table class="ft__table" data-scrollwrap="1">
                <thead>
                    <tr>
                        <th scope="col">{{ table.rowTitle }}</th>
                        @for (column of table.columns; track column) { <th scope="col">{{ column }}</th> }
                    </tr>
                </thead>
                <tbody>
                    @for (row of table.rows; track row.label) {
                        <tr>
                            <th scope="row">{{ row.label }}</th>
                            @for (value of row.values; track $index) {
                                <td [attr.data-label]="table.columns[$index]">
                                    @if (table.code?.includes($index)) { <code>{{ value }}</code> } @else { {{ value }} }
                                </td>
                            }
                        </tr>
                    }
                </tbody>
            </table>
        </div>
    `,
    styleUrl: './fact-table.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FactTableComponent {
    @Input({ required: true }) table!: FactTable;
}
