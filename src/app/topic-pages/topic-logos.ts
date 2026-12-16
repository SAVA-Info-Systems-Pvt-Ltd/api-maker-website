import type { TopicLogo } from './topic-page.types';

/*
 * The logos the topic pages show : the databases API Maker connects to and the languages of server code. They are
 * drawn for light backgrounds, so the pages put them on light tiles in both themes. The languages come from the
 * runtimes of the admin panel (api_maker_fe_rust/src/assets/images/runtimes), javascript.svg is drawn here.
 */
const DB = 'assets/images/local-run/databases/';
const LANG = 'assets/images/languages/';

export const TOPIC_LOGOS: Record<TopicLogo, { name: string; src: string }> = {
    mongodb: { name: 'MongoDB', src: `${DB}mongodb.svg` },
    postgresql: { name: 'PostgreSQL', src: `${DB}postgresql.svg` },
    mysql: { name: 'MySQL', src: `${DB}mysql.svg` },
    mariadb: { name: 'MariaDB', src: `${DB}mariadb.svg` },
    sqlserver: { name: 'SQL Server', src: `${DB}sqlserver.svg` },
    oracle: { name: 'Oracle', src: `${DB}oracle.svg` },
    tidb: { name: 'TiDB', src: `${DB}tidb.svg` },
    percona: { name: 'Percona XtraDB', src: `${DB}percona.svg` },
    typescript: { name: 'TypeScript', src: `${LANG}typescript.svg` },
    javascript: { name: 'JavaScript', src: `${LANG}javascript.svg` },
    nodejs: { name: 'Node.js', src: `${LANG}nodejs.svg` },
    python: { name: 'Python', src: `${LANG}python.svg` },
    php: { name: 'PHP', src: `${LANG}php.svg` },
    csharp: { name: 'C#', src: `${LANG}csharp.svg` },
    go: { name: 'Go', src: `${LANG}go.svg` },
    rust: { name: 'Rust', src: `${LANG}rust.svg` },
    java: { name: 'Java', src: `${LANG}java.svg` },
    kotlin: { name: 'Kotlin', src: `${LANG}kotlin.svg` },
};
