import { MIGRATION } from './migration.scene';

/*
 * The move from the backend you run today to API Maker, on its page (/architectures/migration) : its live
 * diagram (migration.scene.ts), the steps of the diagram grouped in three phases, and what never changes on the way.
 */

export { MIGRATION };

export interface MigrationPhase {
    name: string;
    text: string;
    icon: string;
    steps: number[]; // indexes of the steps of the diagram
}

export const MIGRATION_PHASES: MigrationPhase[] = [
    { name: 'Get ready', text: 'Nothing changes for your users yet.', icon: 'fa-toolbox', steps: [0, 1, 2] },
    { name: 'Switch the easy part', text: 'Auth, then the APIs API Maker makes for you.', icon: 'fa-wand-magic-sparkles', steps: [3, 4] },
    { name: 'Move the logic', text: 'Each custom API, when it is ready.', icon: 'fa-code', steps: [5, 6, 7] },
];

// What stays the same during the whole move
export const MIGRATION_KEEPS: { icon: string; text: string }[] = [
    { icon: 'fa-database', text: 'The same database' },
    { icon: 'fa-copy', text: 'No data to copy' },
    { icon: 'fa-users', text: 'Users stay signed in' },
    { icon: 'fa-clock', text: 'No downtime' },
    { icon: 'fa-rotate-left', text: 'Undo any API with one URL' },
];
