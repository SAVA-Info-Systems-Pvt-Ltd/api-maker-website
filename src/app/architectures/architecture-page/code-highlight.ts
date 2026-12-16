/*
 * Colors of the commands and settings shown on the architecture pages : .env files, shell commands and JSON.
 * Small on purpose, it only knows what the snippets contain.
 */

export type TokenKind = 'plain' | 'comment' | 'key' | 'value' | 'command' | 'punct';

export interface CodeToken {
    text: string;
    kind: TokenKind;
}

export type CodeLang = 'env' | 'bash' | 'json' | 'text';

export function langOf(file: string): CodeLang {
    if (file.endsWith('.env') || file === '.env') return 'env';
    if (file.endsWith('.json') || file.endsWith('.json5')) return 'json';
    return 'bash';
}

export function highlight(code: string, lang: CodeLang): CodeToken[][] {
    return code.split('\n').map(line => {
        if (/^\s*#/.test(line)) return [{ text: line, kind: 'comment' }];
        if (lang === 'env') return envLine(line);
        if (lang === 'json') return jsonLine(line);
        if (lang === 'text') return textLine(line);
        return bashLine(line);
    });
}

// Plain text, a trailing comment muted
function textLine(line: string): CodeToken[] {
    const hash = line.search(/\s{2,}#/);
    if (hash < 0) return [{ text: line, kind: 'plain' }];
    return [{ text: line.slice(0, hash), kind: 'plain' }, { text: line.slice(hash), kind: 'comment' }];
}

// key=value   # comment
function envLine(line: string): CodeToken[] {
    const eq = line.indexOf('=');
    if (eq < 0) return [{ text: line, kind: 'plain' }];
    const tokens: CodeToken[] = [{ text: line.slice(0, eq), kind: 'key' }, { text: '=', kind: 'punct' }];
    const rest = line.slice(eq + 1);
    const hash = rest.search(/\s{2,}#/);
    if (hash < 0) {
        tokens.push({ text: rest, kind: 'value' });
    } else {
        tokens.push({ text: rest.slice(0, hash), kind: 'value' }, { text: rest.slice(hash), kind: 'comment' });
    }
    return tokens;
}

// The command in its own color, the rest plain, a trailing comment muted
function bashLine(line: string): CodeToken[] {
    const match = line.match(/^(\s*)(\S+)(.*)$/);
    if (!match) return [{ text: line, kind: 'plain' }];
    const [, indent, command, rest] = match;
    const tokens: CodeToken[] = [];
    if (indent) tokens.push({ text: indent, kind: 'plain' });
    tokens.push({ text: command, kind: 'command' });
    const hash = rest.search(/\s#\s/);
    if (hash < 0) {
        tokens.push({ text: rest, kind: 'plain' });
    } else {
        tokens.push({ text: rest.slice(0, hash), kind: 'plain' }, { text: rest.slice(hash), kind: 'comment' });
    }
    return tokens;
}

// "key": "value" : keys and values in their colors, the rest plain
function jsonLine(line: string): CodeToken[] {
    const tokens: CodeToken[] = [];
    const pattern = /("(?:[^"\\]|\\.)*")(\s*:)?|(\/\/.*$)|(\b-?\d+(?:\.\d+)?\b|\btrue\b|\bfalse\b|\bnull\b)/g;
    let last = 0;
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(line))) {
        if (match.index > last) tokens.push({ text: line.slice(last, match.index), kind: 'plain' });
        if (match[3]) {
            tokens.push({ text: match[3], kind: 'comment' });
        } else if (match[1] && match[2]) {
            tokens.push({ text: match[1], kind: 'key' }, { text: match[2], kind: 'punct' });
        } else {
            tokens.push({ text: match[0], kind: 'value' });
        }
        last = match.index + match[0].length;
    }
    if (last < line.length) tokens.push({ text: line.slice(last), kind: 'plain' });
    return tokens;
}
