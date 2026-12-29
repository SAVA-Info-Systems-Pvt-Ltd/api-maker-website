/*
 * Colors of the code shown on the feature pages : TypeScript, Python, Java, Rust, SQL, TOML, JSON, HTTP requests and shell commands.
 * It runs in the template, so the prerendered page already has its colors. Small on purpose : it only
 * knows what the snippets of the pages contain.
 */

export type FeatureCodeLang = 'ts' | 'python' | 'java' | 'rust' | 'sql' | 'toml' | 'json' | 'http' | 'bash' | 'text';

export type FeatureTokenKind = 'plain' | 'comment' | 'keyword' | 'string' | 'number' | 'key' | 'fn' | 'punct' | 'method';

export interface FeatureToken {
    text: string;
    kind: FeatureTokenKind;
}

export function codeLangOf(file: string): FeatureCodeLang {
    if (/\.(ts|js|tsx)$/.test(file)) return 'ts';
    if (/\.py$/.test(file)) return 'python';
    if (/\.java$/.test(file)) return 'java';
    if (/\.rs$/.test(file)) return 'rust';
    if (/\.sql$/.test(file)) return 'sql';
    if (/\.toml$/.test(file)) return 'toml';
    if (/\.json5?$/.test(file)) return 'json';
    if (/^(request|response|http)/i.test(file)) return 'http';
    if (/\.(sh|bash)$/.test(file) || file === 'terminal') return 'bash';
    return 'text';
}

export function highlightCode(code: string, lang: FeatureCodeLang): FeatureToken[][] {
    const lines = code.split('\n');
    if (lang === 'http') return httpLines(lines);
    return lines.map(line => {
        if (lang === 'ts') return tsLine(line);
        if (lang === 'java') return tsLine(line, JAVA_KEYWORDS);
        if (lang === 'rust') return tsLine(line, RUST_KEYWORDS);
        if (lang === 'python') return pythonLine(line);
        if (lang === 'sql') return sqlLine(line);
        if (lang === 'toml') return tomlLine(line);
        if (lang === 'json') return jsonLine(line);
        if (lang === 'bash') return bashLine(line);
        return textLine(line);
    });
}

const TS_KEYWORDS = new Set([
    'const', 'let', 'var', 'async', 'await', 'return', 'function', 'import', 'from', 'export', 'default', 'if', 'else',
    'for', 'of', 'in', 'new', 'throw', 'try', 'catch', 'module', 'exports', 'as', 'typeof', 'interface', 'type',
    'true', 'false', 'null', 'undefined', 'this', 'class', 'extends', 'while', 'break', 'continue', 'switch', 'case',
]);

const JAVA_KEYWORDS = new Set([
    'import', 'package', 'public', 'private', 'static', 'final', 'class', 'record', 'new', 'return', 'throws', 'throw', 'var', 'void', 'if', 'else',
    'for', 'while', 'try', 'catch', 'null', 'true', 'false', 'this',
]);

const RUST_KEYWORDS = new Set([
    'use', 'pub', 'fn', 'async', 'await', 'let', 'mut', 'struct', 'enum', 'impl', 'for', 'in', 'if', 'else', 'match', 'return', 'mod', 'as', 'self',
    'true', 'false', 'dyn', 'while', 'loop', 'move', 'where',
]);

// Strings, comments, numbers, words and the rest, in one pass. Java and Rust are read the same way, with words of their own
function tsLine(line: string, keywords = TS_KEYWORDS): FeatureToken[] {
    const tokens: FeatureToken[] = [];
    const pattern = /(\/\/.*$)|(\/\*.*?\*\/)|('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`)|(\b\d+(?:[._]\d+)*\b)|([A-Za-z_$][\w$]*)/g;
    let last = 0;
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(line))) {
        if (match.index > last) tokens.push({ text: line.slice(last, match.index), kind: 'punct' });
        const [text, lineComment, blockComment, str, num, word] = match;
        if (lineComment || blockComment) {
            tokens.push({ text, kind: 'comment' });
        } else if (str) {
            tokens.push({ text, kind: 'string' });
        } else if (num) {
            tokens.push({ text, kind: 'number' });
        } else if (word) {
            const rest = line.slice(match.index + word.length);
            let kind: FeatureTokenKind = 'plain';
            if (keywords.has(word)) kind = 'keyword';
            else if (/^\s*\(/.test(rest)) kind = 'fn';
            else if (/^\s*:(?!:)/.test(rest) && !/\?\s*$/.test(line.slice(0, match.index))) kind = 'key';
            tokens.push({ text, kind });
        }
        last = match.index + text.length;
    }
    if (last < line.length) tokens.push({ text: line.slice(last), kind: 'punct' });
    return tokens;
}

const PYTHON_KEYWORDS = new Set([
    'async', 'await', 'def', 'return', 'from', 'import', 'as', 'if', 'else', 'elif', 'for', 'in', 'not', 'and', 'or', 'is',
    'try', 'except', 'finally', 'raise', 'while', 'break', 'continue', 'with', 'class', 'lambda', 'True', 'False', 'None',
]);

// The same one pass as TypeScript : # comments, strings (with their prefix), numbers, words
function pythonLine(line: string): FeatureToken[] {
    const tokens: FeatureToken[] = [];
    const pattern = /(#.*$)|([rbf]{0,2}'(?:[^'\\]|\\.)*'|[rbf]{0,2}"(?:[^"\\]|\\.)*")|(\b\d+(?:[._]\d+)*\b)|([A-Za-z_]\w*)/g;
    let last = 0;
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(line))) {
        if (match.index > last) tokens.push({ text: line.slice(last, match.index), kind: 'punct' });
        const [text, comment, str, num, word] = match;
        if (comment) {
            tokens.push({ text, kind: 'comment' });
        } else if (str) {
            tokens.push({ text, kind: 'string' });
        } else if (num) {
            tokens.push({ text, kind: 'number' });
        } else if (word) {
            const rest = line.slice(match.index + word.length);
            let kind: FeatureTokenKind = 'plain';
            if (PYTHON_KEYWORDS.has(word)) kind = 'keyword';
            else if (/^\s*\(/.test(rest)) kind = 'fn';
            tokens.push({ text, kind });
        }
        last = match.index + text.length;
    }
    if (last < line.length) tokens.push({ text: line.slice(last), kind: 'punct' });
    return tokens;
}

const SQL_KEYWORDS = new Set(('create table function policy trigger extension index view or replace returns return language as security definer invoker set on for to using with check '
    + 'select from where and not exists in is null insert into values update delete alter enable row level default primary key references unique cascade generated always identity '
    + 'begin end rollback commit if then else order by group limit desc asc left right inner join grant revoke schema publication add role local true false stable volatile immutable '
    + 'plpgsql sql bigint text uuid boolean integer int numeric date timestamptz jsonb before after each execute').split(' '));

// -- comments, 'strings', $$ bodies read as SQL, words in any case
function sqlLine(line: string): FeatureToken[] {
    const tokens: FeatureToken[] = [];
    const pattern = /(--.*$)|('(?:[^']|'')*')|("(?:[^"])*")|(\b\d+(?:\.\d+)*\b)|([A-Za-z_][\w]*)/g;
    let last = 0;
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(line))) {
        if (match.index > last) tokens.push({ text: line.slice(last, match.index), kind: 'punct' });
        const [text, comment, str, name, num, word] = match;
        const rest = line.slice(match.index + text.length);
        if (comment) tokens.push({ text, kind: 'comment' });
        else if (str || name) tokens.push({ text, kind: 'string' });
        else if (num) tokens.push({ text, kind: 'number' });
        else if (word) tokens.push({ text, kind: SQL_KEYWORDS.has(word.toLowerCase()) ? 'keyword' : /^\(/.test(rest) ? 'fn' : 'plain' });
        last = match.index + text.length;
    }
    if (last < line.length) tokens.push({ text: line.slice(last), kind: 'punct' });
    return tokens;
}

// [a.part] and name = value
function tomlLine(line: string): FeatureToken[] {
    if (/^\s*#/.test(line)) return [{ text: line, kind: 'comment' }];
    if (/^\s*\[/.test(line)) return [{ text: line, kind: 'keyword' }];
    const pair = line.match(/^(\s*[\w.-]+)(\s*=\s*)(.*)$/);
    return pair ? [{ text: pair[1], kind: 'key' }, { text: pair[2], kind: 'punct' }, ...jsonLine(pair[3])] : [{ text: line, kind: 'plain' }];
}

// "key": "value" : keys, strings, numbers and literals in their colors
function jsonLine(line: string): FeatureToken[] {
    const tokens: FeatureToken[] = [];
    const pattern = /("(?:[^"\\]|\\.)*")(\s*:)?|(\/\/.*$)|(\b-?\d+(?:\.\d+)?\b)|(\btrue\b|\bfalse\b|\bnull\b)/g;
    let last = 0;
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(line))) {
        if (match.index > last) tokens.push({ text: line.slice(last, match.index), kind: 'punct' });
        if (match[3]) tokens.push({ text: match[3], kind: 'comment' });
        else if (match[1] && match[2]) tokens.push({ text: match[1], kind: 'key' }, { text: match[2], kind: 'punct' });
        else if (match[1]) tokens.push({ text: match[1], kind: 'string' });
        else if (match[4]) tokens.push({ text: match[4], kind: 'number' });
        else tokens.push({ text: match[5], kind: 'keyword' });
        last = match.index + match[0].length;
    }
    if (last < line.length) tokens.push({ text: line.slice(last), kind: 'punct' });
    return tokens;
}

// Request lines, then headers, then a JSON body after an empty line. Several requests can follow each other.
function httpLines(lines: string[]): FeatureToken[][] {
    let inBody = false;
    return lines.map(line => {
        const request = line.match(/^(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)(\s+)(\S+)(.*)$/);
        if (request) {
            inBody = false;
            const [, method, space, path, rest] = request;
            const tokens: FeatureToken[] = [{ text: method, kind: 'method' }, { text: space, kind: 'plain' }, { text: path, kind: 'string' }];
            if (rest) tokens.push(...commentAware(rest));
            return tokens;
        }
        if (/^\s*#/.test(line)) return [{ text: line, kind: 'comment' }];
        if (!line.trim()) {
            inBody = true;
            return [{ text: line, kind: 'plain' }];
        }
        const header = !inBody && line.match(/^([\w-]+)(:\s*)(.*)$/);
        if (header) return [{ text: header[1], kind: 'key' }, { text: header[2], kind: 'punct' }, { text: header[3], kind: 'plain' }];
        return jsonLine(line);
    });
}

// The first word of a line which is a command. Any other line is what a command printed.
const SHELL_COMMAND = new RegExp('^(?:npm|npx|pnpm|yarn|node|tsx|api-maker|supabase|api_maker_be|cd|mkdir|cp|mv|rm|ls|cat|tail|echo|export|chmod|openssl|nc|ss|curl|wget|git|docker|cargo|rustup'
    + '|pip|python3?|go|dotnet|composer|php|java|mvn|gradle|psql|pg_dump|pg_restore|createdb|mysql|mysqldump|mariadb|mongosh|mongodump|mongorestore|redis-cli|sudo|apt|apt-get|dnf|brew'
    + '|systemctl|journalctl|ufw|ssh|scp|caddy|nginx|bash|sh|aws|rclone|\\$|\\./\\S+|[A-Z][A-Z0-9_]*=.*)$');

// The command in its own color, a trailing comment muted
function bashLine(line: string): FeatureToken[] {
    if (/^\s*#/.test(line)) return [{ text: line, kind: 'comment' }];
    const match = line.match(/^(\s*)(\S+)(.*)$/);
    if (!match || !SHELL_COMMAND.test(match[2])) return commentAware(line);
    const [, indent, command, rest] = match;
    const tokens: FeatureToken[] = [];
    if (indent) tokens.push({ text: indent, kind: 'plain' });
    tokens.push({ text: command, kind: 'fn' }, ...commentAware(rest));
    return tokens;
}

function textLine(line: string): FeatureToken[] {
    if (/^\s*#/.test(line)) return [{ text: line, kind: 'comment' }];
    return commentAware(line);
}

// Plain text, a trailing "  # comment" muted
function commentAware(text: string): FeatureToken[] {
    const hash = text.search(/\s{2,}#/);
    if (hash < 0) return [{ text, kind: 'plain' }];
    return [{ text: text.slice(0, hash), kind: 'plain' }, { text: text.slice(hash), kind: 'comment' }];
}
