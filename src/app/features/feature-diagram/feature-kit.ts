import { BRAND_FONT, DARK as ARCH_DARK, ICON_FONT, LIGHT as ARCH_LIGHT, MONO_FONT, Palette as ArchPalette, UI_FONT } from '../../architectures/diagram/diagram.theme';
import type { LogoKey, Tone } from '../../architectures/diagram/diagram.types';
import { clamp01, easeInOut, easeOutBack } from './feature-scene';

/*
 * Drawing kit of the feature diagrams : the look of the live diagram of the home hero (white cards, the brand
 * edge of API Maker, glowing requests with a trail) and what a feature needs on top of it : code editors,
 * JSON, tables, databases, HTTP requests and status codes, charts. Everything is in design units, the engine
 * scales the canvas to the layout. The helpers draw at the current opacity of the context and leave it as found.
 */

export interface Pt { x: number; y: number; }

export const pt = (x: number, y: number): Pt => ({ x, y });

// ── Palette ───────────────────────────────────────────────────
interface CodeColors {
    bg: string;
    bar: string;
    edge: string;
    gutter: string;
    line: string;      // highlight of the current line
    text: string;
    keyword: string;
    string: string;
    number: string;
    prop: string;
    fn: string;
    comment: string;
    punct: string;
    bool: string;
    type: string;
    muted: string;
}

export interface FeaturePalette extends ArchPalette {
    code: CodeColors;
    codeOnCard: CodeColors;  // code drawn on a card instead of an editor
    row: string;       // background of a table header or a highlighted inner row
    rowEdge: string;
    grid: string;      // lines of charts
    wire: string;      // a wire with nothing flowing on it
}

// Code editors of the dark theme, and code on its cards
const CODE: CodeColors = {
    bg: '#0d1829',
    bar: '#13223a',
    edge: 'rgba(148, 163, 184, 0.22)',
    gutter: '#4b5d78',
    line: 'rgba(130, 170, 255, 0.10)',
    text: '#d6deeb',
    keyword: '#c792ea',
    string: '#ecc48d',
    number: '#f78c6c',
    prop: '#7fdbca',
    fn: '#82aaff',
    comment: '#6b8599',
    punct: '#8aa2b5',
    bool: '#ff7aa2',
    type: '#ffcb6b',
    muted: '#8193ab',
};

// Code on a white card of the light theme
const CODE_ON_LIGHT: CodeColors = {
    ...CODE,
    text: '#0f172a',
    keyword: '#7c3aed',
    string: '#b45309',
    number: '#c2410c',
    prop: '#0f766e',
    fn: '#1d4ed8',
    comment: '#64748b',
    punct: '#64748b',
    bool: '#be123c',
    type: '#a16207',
    muted: '#64748b',
    gutter: '#94a3b8',
};

// Code editors of the light theme : light, like the code boxes of the pages
const CODE_LIGHT: CodeColors = {
    ...CODE_ON_LIGHT,
    bg: '#f8fafc',
    bar: '#eef2f7',
    edge: 'rgba(15, 23, 42, 0.12)',
    line: 'rgba(3, 128, 208, 0.08)',
};

export const FEATURE_LIGHT: FeaturePalette = {
    ...ARCH_LIGHT,
    code: CODE_LIGHT,
    codeOnCard: CODE_ON_LIGHT,
    row: '#f1f5f9',
    rowEdge: 'rgba(15, 23, 42, 0.08)',
    grid: 'rgba(15, 23, 42, 0.07)',
    wire: 'rgba(15, 23, 42, 0.3)',
};

export const FEATURE_DARK: FeaturePalette = {
    ...ARCH_DARK,
    code: { ...CODE, bg: '#081221', bar: '#0e1b30', edge: 'rgba(148, 163, 184, 0.2)' },
    codeOnCard: CODE,
    row: '#10213a',
    rowEdge: 'rgba(148, 163, 184, 0.14)',
    grid: 'rgba(148, 163, 184, 0.1)',
    wire: 'rgba(148, 163, 184, 0.4)',
};

// ── Icons : Font Awesome 6 glyphs by their class name, brands marked ──
const SOLID_ICONS: Record<string, number> = {
    'database': 0xf1c0, 'table': 0xf0ce, 'table-list': 0xf00b, 'table-cells': 0xf00a, 'server': 0xf233, 'bolt': 0xf0e7,
    'code': 0xf121, 'file-code': 0xf1c9, 'terminal': 0xf120, 'lock': 0xf023, 'lock-open': 0xf3c1, 'key': 0xf084,
    'shield-halved': 0xf3ed, 'user': 0xf007, 'users': 0xf0c0, 'user-shield': 0xf505, 'user-gear': 0xf4fe, 'user-tie': 0xf508,
    'id-badge': 0xf2c1, 'globe': 0xf0ac, 'mobile-screen': 0xf3cf, 'desktop': 0xf390, 'laptop-code': 0xf5fc, 'cloud': 0xf0c2,
    'clock': 0xf017, 'calendar-days': 0xf073, 'stopwatch': 0xf2f2, 'hourglass-half': 0xf252, 'bell': 0xf0f3, 'envelope': 0xf0e0,
    'paper-plane': 0xf1d8, 'gear': 0xf013, 'gears': 0xf085, 'sliders': 0xf1de, 'check': 0xf00c, 'xmark': 0xf00d,
    'circle-check': 0xf058, 'circle-xmark': 0xf057, 'triangle-exclamation': 0xf071, 'bug': 0xf188, 'vial': 0xf492,
    'flask': 0xf0c3, 'vials': 0xf493, 'rotate': 0xf2f1, 'arrows-rotate': 0xf021, 'rotate-left': 0xf2ea,
    'clock-rotate-left': 0xf1da, 'code-branch': 0xf126, 'code-merge': 0xf387, 'code-pull-request': 0xe13c, 'code-compare': 0xe13a,
    'code-commit': 0xf386, 'cube': 0xf1b2, 'cubes': 0xf1b3, 'box': 0xf466, 'boxes-stacked': 0xf468, 'layer-group': 0xf5fd,
    'sitemap': 0xf0e8, 'diagram-project': 0xf542, 'network-wired': 0xf6ff, 'plug': 0xf1e6, 'link': 0xf0c1, 'filter': 0xf0b0,
    'magnifying-glass': 0xf002, 'list': 0xf03a, 'list-check': 0xf0ae, 'chart-line': 0xf201, 'chart-column': 0xe0e3,
    'chart-simple': 0xe473, 'gauge-high': 0xf625, 'heart-pulse': 0xf21e, 'memory': 0xf538, 'microchip': 0xf2db,
    'hard-drive': 0xf0a0, 'fire': 0xf06d, 'tower-broadcast': 0xf519, 'satellite-dish': 0xf7c0, 'language': 0xf1ab,
    'earth-asia': 0xf57e, 'comment': 0xf075, 'comments': 0xf086, 'file-lines': 0xf15c, 'file-pdf': 0xf1c1,
    'file-excel': 0xf1c3, 'file-image': 0xf1c5, 'image': 0xf03e, 'store': 0xf54e, 'cart-shopping': 0xf07a,
    'credit-card': 0xf09d, 'circle-nodes': 0xe4e2, 'route': 0xf4d7, 'arrow-right': 0xf061, 'arrow-down': 0xf063,
    'right-left': 0xf362, 'share-nodes': 0xf1e0, 'eye': 0xf06e, 'eye-slash': 0xf070, 'mask': 0xf6fa, 'user-secret': 0xf21b,
    'fingerprint': 0xf577, 'floppy-disk': 0xf0c7, 'play': 0xf04b, 'pause': 0xf04c, 'forward': 0xf04e, 'repeat': 0xf363,
    'infinity': 0xf534, 'bars-staggered': 0xf550, 'wave-square': 0xf83e, 'hashtag': 0x23, 'tag': 0xf02b, 'tags': 0xf02c,
    'puzzle-piece': 0xf12e, 'toolbox': 0xf552, 'screwdriver-wrench': 0xf7d9, 'wrench': 0xf0ad, 'trash-can': 0xf2ed,
    'pen-to-square': 0xf044, 'broom': 0xf51a, 'recycle': 0xf1b8, 'skull': 0xf54c, 'wand-magic-sparkles': 0xe2ca,
    'rocket': 0xf135, 'plug-circle-check': 0xe55c, 'plug-circle-bolt': 0xe55b, 'handshake': 0xf2b5, 'house': 0xf015,
    'building': 0xf1ad, 'shop': 0xf54f, 'receipt': 0xf543, 'money-bill-wave': 0xf53a, 'envelope-open-text': 0xf658,
    'bullhorn': 0xf0a1, 'folder-tree': 0xf802, 'folder': 0xf07b, 'file-import': 0xf56f, 'file-export': 0xf56e,
    'download': 0xf019, 'upload': 0xf093, 'square-check': 0xf14a, 'arrow-rotate-right': 0xf01e, 'eraser': 0xf12d,
    'magnifying-glass-chart': 0xe522, 'temperature-half': 0xf2c9, 'ghost': 0xf6e2, 'robot': 0xf544, 'ban': 0xf05e,
    'shield': 0xf132, 'user-lock': 0xf502, 'caret-down': 0xf0d7, 'star': 0xf005, 'folder-open': 0xf07c, 'file-shield': 0xe4f0,
    'reply': 0xf3e5, 'book-open': 0xf518, 'id-card': 0xf2c2, 'unlock-keyhole': 0xf13e, 'toggle-on': 0xf205, 'box-open': 0xf49e,
    'user-check': 0xf4fc, 'mobile-screen-button': 0xf3cd, 'keyboard': 0xf11c, 'envelope-circle-check': 0xe4e8, 'certificate': 0xf0a3,
};

const BRAND_ICONS: Record<string, number> = {
    'docker': 0xf395, 'gitlab': 0xf296, 'github': 0xf09b, 'bitbucket': 0xf171, 'git-alt': 0xf841, 'google': 0xf1a0,
    'microsoft': 0xf3ca, 'aws': 0xf375, 'stripe': 0xf429, 'mailchimp': 0xf59e, 'google-drive': 0xf3aa, 'node-js': 0xf3d3,
    'js': 0xf3b8,
};

// ── Options ───────────────────────────────────────────────────
export interface TextOpts {
    size?: number;
    weight?: number;
    color?: string;
    align?: CanvasTextAlign;
    mono?: boolean;
    max?: number;      // widest the text may be : cut with an ellipsis
}

export interface CardOpts {
    r?: number;
    fill?: string | CanvasGradient;
    edge?: string;
    title?: string;
    icon?: string;
    logo?: LogoKey;    // in place of the icon
    tone?: Tone;       // accent : icon, glow
    glow?: number;     // 0 to 1 : a lit edge in the tone
    tag?: string;      // right of the title
    shadow?: boolean;
    dashed?: boolean;
}

export interface PillOpts {
    tone?: Tone;
    solid?: boolean;   // filled with the tone, white text
    icon?: string;
    size?: number;
    h?: number;
    mono?: boolean;
    weight?: number;
    plain?: boolean;   // white pill with a grey edge
}

export interface CodeOpts {
    lang?: CodeLang;
    size?: number;
    lh?: number;       // line height
    reveal?: number;   // characters typed so far, the whole code when missing
    cursor?: boolean;  // blinking caret after the last character typed
    hl?: number;       // line in the spotlight
    hlTone?: Tone;
    lineAlpha?: (i: number) => number;
    gutter?: boolean;  // line numbers
    max?: number;      // widest a line may be
    onCard?: boolean;  // on a card, not in an editor : colors for its background
}

export interface EditorOpts extends CodeOpts {
    title?: string;
    tag?: string;      // right of the bar
    tagTone?: Tone;
    padX?: number;
    padY?: number;
}

export interface TableCol {
    label: string;
    w: number;
    align?: CanvasTextAlign;
    mono?: boolean;
}

export interface TableRow {
    cells: string[];
    alpha?: number;
    tone?: Tone;           // highlighted row
    glow?: number;         // 0 to 1, strength of the highlight
    dy?: number;           // slides the row
    strike?: number;       // 0 to 1 : struck through, removed
    cellTone?: (Tone | null)[];
}

export interface TableOpts {
    rowH?: number;
    headH?: number;
    size?: number;
    colAlpha?: number[];   // fades columns
    head?: boolean;
}

export interface WireOpts {
    color?: string;
    w?: number;
    dash?: number[];
    flow?: Tone;           // dashes running along the wire in this color
    flowSpeed?: number;
    active?: number;       // 0 to 1 : lit in the flow color
    arrow?: boolean;
    alpha?: number;
    ends?: boolean;        // flow wires : a small port at each end, true when missing
}

export type CodeLang = 'ts' | 'json' | 'yaml' | 'xml' | 'sql' | 'http' | 'plain' | 'cron' | 'sh';

// A line of code with an identity, for `morph`
export interface MorphLine {
    key: string;
    text: string;
    logo?: LogoKey;    // at the right end : where the data comes from
}

type TokenKind = 'text' | 'keyword' | 'string' | 'number' | 'prop' | 'fn' | 'comment' | 'punct' | 'bool' | 'type' | 'muted';

interface Token { t: string; k: TokenKind; }

const TS_KEYWORDS = new Set([
    'import', 'from', 'export', 'default', 'async', 'await', 'function', 'return', 'const', 'let', 'var', 'if', 'else', 'for',
    'of', 'in', 'new', 'throw', 'try', 'catch', 'module', 'exports', 'as', 'typeof', 'while', 'true', 'false', 'null', 'undefined',
]);
const SQL_KEYWORDS = new Set([
    'SELECT', 'FROM', 'WHERE', 'ALTER', 'TABLE', 'ADD', 'COLUMN', 'AFTER', 'NULL', 'NOT', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET',
    'CREATE', 'INDEX', 'ON', 'JOIN', 'AND', 'OR', 'IN', 'varchar', 'VARCHAR', 'INT', 'DEFAULT',
]);
const HTTP_METHODS = new Set(['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'WS']);

export const METHOD_TONES: Record<string, Tone> = { GET: 'res', POST: 'req', PUT: 'warn', DELETE: 'bad', PATCH: 'write', WS: 'event' };

export class Kit {
    ctx!: CanvasRenderingContext2D;
    pal: FeaturePalette = FEATURE_LIGHT;
    A = 0;                 // ambient time
    iconFont = false;
    brandFont = false;

    private readonly widths = new Map<string, number>();
    private readonly sprites = new Map<string, HTMLCanvasElement>();
    private readonly tokens = new Map<string, Token[]>();

    constructor(private readonly logoImage: (key: LogoKey, size: number) => CanvasImageSource | null) {}

    begin(ctx: CanvasRenderingContext2D, pal: FeaturePalette, A: number): void {
        this.ctx = ctx;
        this.pal = pal;
        this.A = A;
    }

    fontsChanged(): void {
        this.widths.clear();
    }

    // ── Opacity and transforms ──
    push(alpha = 1): void {
        this.ctx.save();
        if (alpha !== 1) this.ctx.globalAlpha *= clamp01(alpha);
    }

    pop(): void {
        this.ctx.restore();
    }

    // Scales around a point : pops, shrinks
    scaleAt(cx: number, cy: number, s: number): void {
        if (s === 1) return;
        this.ctx.translate(cx, cy);
        this.ctx.scale(s, s);
        this.ctx.translate(-cx, -cy);
    }

    // Pop-in scale for an item shown at `k` (0 to 1)
    pop01(k: number, from = 0.6): number {
        return from + (1 - from) * easeOutBack(k);
    }

    tone(t: Tone): string {
        return this.pal.tones[t];
    }

    tint(t: Tone): string {
        return this.pal.tints[t];
    }

    // ── Text ──
    measure(text: string, size: number, weight = 500, mono = false): number {
        const key = `${weight}|${size}|${mono ? 1 : 0}|${text}`;
        let width = this.widths.get(key);
        if (width === undefined) {
            this.ctx.font = `${weight} ${size}px ${mono ? MONO_FONT : UI_FONT}`;
            width = this.ctx.measureText(text).width;
            this.widths.set(key, width);
        }
        return width;
    }

    fit(text: string, size: number, weight: number, max: number, mono = false): string {
        if (this.measure(text, size, weight, mono) <= max) return text;
        let shown = text;
        while (shown.length > 2 && this.measure(`${shown}…`, size, weight, mono) > max) shown = shown.slice(0, -1);
        return `${shown}…`;
    }

    // Draws a line of text, centered on y. Returns its width.
    text(text: string, x: number, y: number, o: TextOpts = {}): number {
        const size = o.size ?? 11;
        const weight = o.weight ?? 500;
        const shown = o.max !== undefined ? this.fit(text, size, weight, o.max, o.mono) : text;
        const ctx = this.ctx;
        ctx.font = `${weight} ${size}px ${o.mono ? MONO_FONT : UI_FONT}`;
        ctx.fillStyle = o.color ?? this.pal.text;
        ctx.textAlign = o.align ?? 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(shown, x, y + 0.5);
        return this.measure(shown, size, weight, o.mono);
    }

    // A glyph of Font Awesome, drawn once its font is there
    icon(name: string, x: number, y: number, size: number, color: string): boolean {
        const brand = BRAND_ICONS[name];
        const solid = SOLID_ICONS[name];
        if (brand !== undefined ? !this.brandFont : !this.iconFont) return false;
        const code = brand ?? solid;
        if (code === undefined) return false;
        const ctx = this.ctx;
        ctx.font = brand !== undefined ? `400 ${size}px ${BRAND_FONT}` : `900 ${size}px ${ICON_FONT}`;
        ctx.fillStyle = color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String.fromCodePoint(code), x, y + 0.5);
        return true;
    }

    iconReady(name: string): boolean {
        return BRAND_ICONS[name] !== undefined ? this.brandFont : SOLID_ICONS[name] !== undefined && this.iconFont;
    }

    logo(key: LogoKey, cx: number, cy: number, size: number): void {
        const img = this.logoImage(key, size);
        if (img) this.ctx.drawImage(img, cx - size / 2, cy - size / 2, size, size);
    }

    // ── Shapes ──
    rr(x: number, y: number, w: number, h: number, r: number): void {
        const rad = Math.max(0, Math.min(r, w / 2, h / 2));
        const ctx = this.ctx;
        ctx.beginPath();
        ctx.moveTo(x + rad, y);
        ctx.arcTo(x + w, y, x + w, y + h, rad);
        ctx.arcTo(x + w, y + h, x, y + h, rad);
        ctx.arcTo(x, y + h, x, y, rad);
        ctx.arcTo(x, y, x + w, y, rad);
        ctx.closePath();
    }

    dot(x: number, y: number, r: number, color: string): void {
        const ctx = this.ctx;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
    }

    // Soft shadow without canvas blur : many cards stay cheap
    shadow(x: number, y: number, w: number, h: number, r: number): void {
        const ctx = this.ctx;
        const base = ctx.globalAlpha;
        ctx.fillStyle = this.pal.shadow;
        ctx.globalAlpha = base * (this.pal.dark ? 0.9 : 0.55);
        this.rr(x + 0.5, y + 3, w - 1, h, r);
        ctx.fill();
        ctx.globalAlpha = base * (this.pal.dark ? 0.5 : 0.35);
        this.rr(x - 1, y + 1.5, w + 2, h + 2, r + 1);
        ctx.fill();
        ctx.globalAlpha = base;
    }

    // A white card, with an optional header (icon and title) and a lit edge in a tone
    card(x: number, y: number, w: number, h: number, o: CardOpts = {}): void {
        const ctx = this.ctx;
        const pal = this.pal;
        const r = o.r ?? 10;
        if (o.shadow !== false) this.shadow(x, y, w, h, r);
        this.rr(x, y, w, h, r);
        ctx.fillStyle = o.fill ?? pal.node;
        ctx.fill();
        if (o.dashed) ctx.setLineDash([4, 3.5]);
        ctx.strokeStyle = o.edge ?? pal.nodeEdge;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.setLineDash([]);
        if (o.tone && o.glow && o.glow > 0) {
            const base = ctx.globalAlpha;
            ctx.globalAlpha = base * clamp01(o.glow);
            ctx.strokeStyle = pal.tones[o.tone];
            ctx.lineWidth = 1.6;
            ctx.stroke();
            ctx.globalAlpha = base;
        }
        if (o.title) this.cardHead(x, y, w, o);
    }

    // Header of a card : a tinted icon badge, the title, a tag at the right, a line under it
    cardHead(x: number, y: number, w: number, o: CardOpts): void {
        const pal = this.pal;
        const tone = o.tone ?? 'info';
        const hy = y + 14;
        let tx = x + 11;
        if (o.logo) {
            this.logoBadge(x + 17, hy, 18, o.logo);
            tx = x + 31;
        } else if (o.icon && this.iconReady(o.icon)) {
            this.rr(x + 9, hy - 8, 16, 16, 5);
            this.ctx.fillStyle = pal.tints[tone];
            this.ctx.fill();
            this.icon(o.icon, x + 17, hy, 9, pal.tones[tone]);
            tx = x + 31;
        }
        const tagW = o.tag ? this.measure(o.tag, 8.6, 600, true) + 10 : 0;
        this.text(o.title ?? '', tx, hy, { size: 10.5, weight: 700, color: pal.text, max: x + w - tx - tagW - 10 });
        if (o.tag) this.text(o.tag, x + w - 10, hy, { size: 8.6, weight: 600, color: pal.muted, align: 'right', mono: true });
        const ctx = this.ctx;
        ctx.strokeStyle = pal.rowEdge;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x + 1, y + 28);
        ctx.lineTo(x + w - 1, y + 28);
        ctx.stroke();
    }

    // API Maker itself : light gradient, its brand edge turning slowly, logo and name
    core(x: number, y: number, w: number, h: number, o: { title?: string; sub?: string; glow?: number; r?: number } = {}): void {
        const ctx = this.ctx;
        const pal = this.pal;
        const r = o.r ?? 14;
        this.shadow(x, y, w, h, r);
        this.rr(x, y, w, h, r);
        const fill = ctx.createLinearGradient(0, y, 0, y + h);
        fill.addColorStop(0, pal.amTop);
        fill.addColorStop(1, pal.amBottom);
        ctx.fillStyle = fill;
        ctx.fill();
        const a = this.A * 0.5 + x * 0.01;
        const cx = x + w / 2;
        const cy = y + h / 2;
        const dx = (Math.cos(a) * w) / 2;
        const dy = (Math.sin(a) * h) / 2;
        const edge = ctx.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy);
        edge.addColorStop(0, pal.edgeA);
        edge.addColorStop(1, pal.edgeB);
        ctx.strokeStyle = edge;
        ctx.lineWidth = 1.4;
        ctx.stroke();
        if (o.glow && o.glow > 0) {
            const base = ctx.globalAlpha;
            ctx.globalAlpha = base * clamp01(o.glow) * (0.55 + 0.3 * Math.sin(this.A * 4));
            ctx.strokeStyle = pal.tones.ok;
            ctx.lineWidth = 2.2;
            ctx.stroke();
            ctx.globalAlpha = base;
        }
        const title = o.title ?? 'API Maker';
        this.logo('logo', x + 20, y + 17, 15);
        this.text(title, x + 32, y + 17, { size: 11.5, weight: 700, color: pal.title, max: w - 44 });
        if (o.sub) this.text(o.sub, x + w - 11, y + 17, { size: 8.6, weight: 600, color: pal.muted, align: 'right', mono: true });
    }

    // A tinted round badge with an icon
    badge(cx: number, cy: number, size: number, icon: string, tone: Tone, solid = false): void {
        const ctx = this.ctx;
        ctx.beginPath();
        ctx.arc(cx, cy, size / 2, 0, Math.PI * 2);
        ctx.fillStyle = solid ? this.pal.tones[tone] : this.pal.tints[tone];
        ctx.fill();
        this.icon(icon, cx, cy, size * 0.48, solid ? '#ffffff' : this.pal.tones[tone]);
    }

    // A rounded square holding a logo, on white in both themes
    logoBadge(cx: number, cy: number, size: number, key: LogoKey): void {
        this.rr(cx - size / 2, cy - size / 2, size, size, size * 0.24);
        this.ctx.fillStyle = this.pal.badge;
        this.ctx.fill();
        this.ctx.strokeStyle = this.pal.badgeEdge;
        this.ctx.lineWidth = 1;
        this.ctx.stroke();
        this.logo(key, cx, cy, size * 0.72);
    }

    // Database tile : its logo, a name and a second line
    db(x: number, y: number, w: number, h: number, key: LogoKey, name: string, o: { sub?: string; tone?: Tone; glow?: number } = {}): void {
        this.card(x, y, w, h, { r: 10, tone: o.tone ?? 'res', glow: o.glow });
        const bs = Math.min(30, h - 12);
        this.logoBadge(x + 8 + bs / 2, y + h / 2, bs, key);
        const tx = x + 14 + bs;
        const max = x + w - tx - 8;
        const cy = y + h / 2;
        this.text(name, tx, cy - (o.sub ? 6.5 : 0), { size: 11, weight: 600, max });
        if (o.sub) this.text(o.sub, tx, cy + 7.5, { size: 8.8, weight: 500, color: this.pal.muted, max, mono: true });
    }

    // A pill centered on (cx, cy). Returns its width.
    pill(cx: number, cy: number, text: string, o: PillOpts = {}): number {
        const w = this.pillWidth(text, o);
        this.pillAt(cx - w / 2, cy, text, o, w);
        return w;
    }

    // A pill starting at x. Returns its width.
    chip(x: number, cy: number, text: string, o: PillOpts = {}): number {
        const w = this.pillWidth(text, o);
        this.pillAt(x, cy, text, o, w);
        return w;
    }

    pillWidth(text: string, o: PillOpts = {}): number {
        const size = o.size ?? 9.4;
        const iconW = o.icon && this.iconReady(o.icon) ? size + 4 : 0;
        return this.measure(text, size, o.weight ?? 600, o.mono) + iconW + size * 1.5;
    }

    private pillAt(x: number, cy: number, text: string, o: PillOpts, w: number): void {
        const ctx = this.ctx;
        const pal = this.pal;
        const size = o.size ?? 9.4;
        const h = o.h ?? size + 8;
        const tone = o.tone ?? 'info';
        const base = ctx.globalAlpha;
        this.rr(x, cy - h / 2, w, h, h / 2);
        let color = pal.tones[tone];
        if (o.solid) {
            ctx.fillStyle = pal.tones[tone];
            ctx.fill();
            color = '#ffffff';
        } else if (o.plain) {
            ctx.fillStyle = pal.node;
            ctx.fill();
            ctx.strokeStyle = pal.nodeEdge;
            ctx.lineWidth = 1;
            ctx.stroke();
            color = pal.muted;
        } else {
            ctx.fillStyle = pal.node;
            ctx.fill();
            ctx.fillStyle = pal.tints[tone];
            ctx.fill();
            ctx.strokeStyle = pal.tones[tone];
            ctx.globalAlpha = base * 0.5;
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.globalAlpha = base;
        }
        let tx = x + size * 0.75;
        if (o.icon && this.icon(o.icon, tx + size / 2, cy, size * 0.95, color)) tx += size + 4;
        this.text(text, tx, cy, { size, weight: o.weight ?? 600, color, mono: o.mono });
    }

    // GET, POST, PUT, DELETE : a solid badge in the color of the method. Returns its width.
    method(x: number, cy: number, method: string, size = 8.4): number {
        const tone = METHOD_TONES[method] ?? 'info';
        const w = this.measure(method, size, 700, true) + 10;
        const h = size + 6;
        this.rr(x, cy - h / 2, w, h, 3.5);
        this.ctx.fillStyle = this.pal.tones[tone];
        this.ctx.fill();
        this.text(method, x + w / 2, cy, { size, weight: 700, color: '#ffffff', align: 'center', mono: true });
        return w;
    }

    // An HTTP request : method badge and path, on a white pill. Returns its width.
    request(x: number, cy: number, method: string, path: string, o: { size?: number; max?: number; h?: number } = {}): number {
        const size = o.size ?? 9.4;
        const h = o.h ?? size + 12;
        const mw = this.measure(method, size - 1, 700, true) + 10;
        let pathText = path;
        const maxPath = o.max !== undefined ? o.max - mw - 18 : Infinity;
        if (maxPath !== Infinity) pathText = this.fit(path, size, 500, maxPath, true);
        const w = mw + 16 + this.measure(pathText, size, 500, true);
        this.card(x, cy - h / 2, w, h, { r: h / 2, shadow: false });
        this.method(x + 4, cy, method, size - 1);
        this.text(pathText, x + mw + 10, cy, { size, weight: 500, color: this.pal.text, mono: true });
        return w;
    }

    // Status code starting at x : green for 2xx, red for errors. Returns its width.
    status(x: number, cy: number, code: number | string, o: { label?: string; size?: number } = {}): number {
        const n = Number(code);
        const tone: Tone = n >= 400 ? 'bad' : n >= 300 ? 'warn' : 'ok';
        const text = o.label ? `${code} ${o.label}` : String(code);
        return this.chip(x, cy, text, { tone, solid: true, size: o.size ?? 9, mono: true, weight: 700 });
    }

    // header-name: value, as sent with a request
    header(x: number, cy: number, name: string, value: string, o: { size?: number; tone?: Tone } = {}): number {
        const size = o.size ?? 8.8;
        const nw = this.measure(`${name}:`, size, 600, true);
        const vw = this.measure(value, size, 600, true);
        const w = nw + vw + size * 2.2;
        const h = size + 9;
        const tone = o.tone ?? 'info';
        this.rr(x, cy - h / 2, w, h, 4);
        this.ctx.fillStyle = this.pal.node;
        this.ctx.fill();
        this.ctx.fillStyle = this.pal.tints[tone];
        this.ctx.fill();
        this.ctx.strokeStyle = this.pal.tones[tone];
        const base = this.ctx.globalAlpha;
        this.ctx.globalAlpha = base * 0.45;
        this.ctx.lineWidth = 1;
        this.ctx.stroke();
        this.ctx.globalAlpha = base;
        this.text(`${name}:`, x + size * 0.8, cy, { size, weight: 600, color: this.pal.muted, mono: true });
        this.text(value, x + size * 0.8 + nw + size * 0.5, cy, { size, weight: 700, color: this.pal.tones[tone], mono: true });
        return w;
    }

    // A small label on a white background, e.g. next to a wire
    note(cx: number, cy: number, text: string, o: { size?: number; mono?: boolean; color?: string; align?: 'center' | 'left' | 'right' } = {}): number {
        const size = o.size ?? 8.8;
        const w = this.measure(text, size, 600, o.mono) + 10;
        const h = size + 7;
        const x = o.align === 'left' ? cx : o.align === 'right' ? cx - w : cx - w / 2;
        this.rr(x, cy - h / 2, w, h, 4);
        this.ctx.fillStyle = this.pal.tab;
        this.ctx.fill();
        this.ctx.strokeStyle = this.pal.badgeEdge;
        this.ctx.lineWidth = 1;
        this.ctx.stroke();
        this.text(text, x + w / 2, cy, { size, weight: 600, color: o.color ?? this.pal.muted, align: 'center', mono: o.mono });
        return w;
    }

    // ── Wires and requests ──
    // A wire with a flow is drawn in the color of what flows on it : a solid track, dashes running along it,
    // and a small port at each end, so that even a short wire between two cards reads as a connection.
    wire(pts: Pt[], o: WireOpts = {}): void {
        if (pts.length < 2) return;
        const ctx = this.ctx;
        const pal = this.pal;
        const base = ctx.globalAlpha;
        const alpha = o.alpha !== undefined ? base * o.alpha : base;
        if (alpha <= 0) return;
        ctx.globalAlpha = alpha;
        this.path(pts);
        if (o.flow) {
            ctx.strokeStyle = pal.tones[o.flow];
            ctx.globalAlpha = alpha * (pal.dark ? 0.46 : 0.38);
            ctx.lineWidth = o.w ?? 1.5;
        } else {
            ctx.strokeStyle = o.color ?? pal.wire;
            ctx.lineWidth = o.w ?? 1.3;
        }
        ctx.setLineDash(o.dash ?? []);
        ctx.stroke();
        if (o.flow) {
            // Dashes running along the wire
            this.path(pts);
            ctx.setLineDash([3.5, 6.5]);
            ctx.lineDashOffset = -this.A * (o.flowSpeed ?? 16);
            ctx.globalAlpha = alpha * (0.6 + 0.4 * clamp01(o.active ?? 0));
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.lineDashOffset = 0;
            ctx.setLineDash([]);
            if (o.ends !== false) {
                ctx.globalAlpha = alpha;
                this.port(pts[0], pal.tones[o.flow]);
                if (!o.arrow) this.port(pts[pts.length - 1], pal.tones[o.flow]);
            }
            ctx.globalAlpha = alpha;
        }
        ctx.setLineDash([]);
        if (o.active && o.active > 0 && !o.flow) {
            this.path(pts);
            ctx.globalAlpha = alpha * clamp01(o.active) * 0.8;
            ctx.strokeStyle = pal.tones.req;
            ctx.lineWidth = 1.8;
            ctx.stroke();
        }
        ctx.globalAlpha = alpha;
        if (o.arrow) this.arrowHead(pts, o.flow ? pal.tones[o.flow] : o.color ?? pal.wire);
        ctx.globalAlpha = base;
    }

    // End of a wire : a ring in the color of the wire around a dot of the card color
    port(p: Pt, color: string): void {
        const ctx = this.ctx;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.6, 0, Math.PI * 2);
        ctx.fillStyle = this.pal.node;
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.4;
        ctx.stroke();
    }

    path(pts: Pt[]): void {
        const ctx = this.ctx;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    }

    arrowHead(pts: Pt[], color: string, size = 5): void {
        const a = pts[pts.length - 2];
        const b = pts[pts.length - 1];
        const ang = Math.atan2(b.y - a.y, b.x - a.x);
        const ctx = this.ctx;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.x - size * Math.cos(ang - 0.45), b.y - size * Math.sin(ang - 0.45));
        ctx.lineTo(b.x - size * Math.cos(ang + 0.45), b.y - size * Math.sin(ang + 0.45));
        ctx.closePath();
        ctx.fill();
    }

    // Point at a share (0 to 1) of the length of a path
    at(pts: Pt[], p: number): Pt {
        if (pts.length === 1) return pts[0];
        let total = 0;
        for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
        let d = clamp01(p) * total;
        for (let i = 1; i < pts.length; i++) {
            const seg = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
            if (d <= seg || i === pts.length - 1) {
                const k = seg > 0 ? Math.min(d / seg, 1) : 0;
                return { x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * k, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * k };
            }
            d -= seg;
        }
        return pts[pts.length - 1];
    }

    length(pts: Pt[]): number {
        let total = 0;
        for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
        return total;
    }

    // A request travelling : a glowing dot with a trail, at a share p of the path
    packet(pts: Pt[], p: number, tone: Tone, o: { r?: number; trail?: boolean } = {}): Pt | null {
        if (p < 0 || p > 1) return null;
        const ctx = this.ctx;
        const pal = this.pal;
        const r = o.r ?? 3;
        const color = pal.tones[tone];
        const head = this.at(pts, p);
        const base = ctx.globalAlpha;
        const light = this.sprite(color);
        if (pal.dark) {
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = base * 0.6;
            ctx.drawImage(light, head.x - r * 3.4, head.y - r * 3.4, r * 6.8, r * 6.8);
            ctx.globalCompositeOperation = 'source-over';
        } else {
            ctx.globalAlpha = base * 0.26;
            ctx.drawImage(light, head.x - r * 2.8, head.y - r * 2.8, r * 5.6, r * 5.6);
        }
        if (o.trail !== false) {
            const len = this.length(pts);
            for (let k = 1; k <= 4; k++) {
                const d = p * len - k * 5.2;
                if (d <= 0) break;
                const q = this.at(pts, d / len);
                ctx.globalAlpha = base * (0.5 - k * 0.1);
                this.dot(q.x, q.y, r * (1 - k * 0.14), color);
            }
        }
        ctx.globalAlpha = base;
        this.dot(head.x, head.y, r, color);
        return head;
    }

    // A request that leaves at t0 and arrives dur later. Returns its progress, null when not on the way.
    flight(pts: Pt[], T: number, t0: number, dur: number, tone: Tone, o: { r?: number; ease?: boolean } = {}): number | null {
        if (T < t0 || T > t0 + dur) return null;
        const raw = (T - t0) / dur;
        const p = o.ease ? easeInOut(raw) : raw;
        this.packet(pts, p, tone, o);
        return raw;
    }

    // Soft round light centered on (cx, cy), added to what is under it in the dark theme
    glow(cx: number, cy: number, r: number, color: string, alpha = 1): void {
        if (alpha <= 0 || r <= 0) return;
        const ctx = this.ctx;
        const base = ctx.globalAlpha;
        const light = this.sprite(color);
        if (this.pal.dark) ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = base * clamp01(alpha) * (this.pal.dark ? 0.6 : 0.3);
        ctx.drawImage(light, cx - r, cy - r, r * 2, r * 2);
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = base;
    }

    // A chip carried along a path : an id list, a token, a file...
    carry(pts: Pt[], p: number, text: string, tone: Tone, o: PillOpts = {}): void {
        if (p < 0 || p > 1) return;
        const q = this.at(pts, p);
        const ctx = this.ctx;
        const light = this.sprite(this.pal.tones[tone]);
        const base = ctx.globalAlpha;
        ctx.globalAlpha = base * 0.35;
        ctx.drawImage(light, q.x - 26, q.y - 26, 52, 52);
        ctx.globalAlpha = base;
        this.pill(q.x, q.y, text, { tone, ...o });
    }

    // A ring leaving a box : something arrived, was saved, started
    ring(x: number, y: number, w: number, h: number, age: number, tone: Tone, o: { dur?: number; grow?: number; r?: number } = {}): void {
        const dur = o.dur ?? 0.7;
        if (age < 0 || age > dur) return;
        const k = age / dur;
        const g = (o.grow ?? 8) * k;
        const ctx = this.ctx;
        const base = ctx.globalAlpha;
        ctx.globalAlpha = base * (1 - k) * 0.9;
        ctx.strokeStyle = this.pal.tones[tone];
        ctx.lineWidth = 1.5;
        this.rr(x - g, y - g, w + g * 2, h + g * 2, (o.r ?? 10) + g);
        ctx.stroke();
        ctx.globalAlpha = base;
    }

    // A label that pops up and fades
    toast(cx: number, cy: number, text: string, tone: Tone, alpha: number, o: { icon?: string; size?: number; rise?: number } = {}): void {
        if (alpha <= 0) return;
        this.push(alpha);
        const size = o.size ?? 9;
        this.pill(cx, cy - (o.rise ?? 0), text, { tone, icon: o.icon, size, mono: true, weight: 700 });
        this.pop();
    }

    // A tick drawn stroke by stroke (k from 0 to 1)
    tick(cx: number, cy: number, size: number, k: number, tone: Tone): void {
        if (k <= 0) return;
        const ctx = this.ctx;
        ctx.beginPath();
        ctx.arc(cx, cy, size / 2, 0, Math.PI * 2);
        ctx.fillStyle = this.pal.tones[tone];
        const base = ctx.globalAlpha;
        ctx.globalAlpha = base * clamp01(k * 2);
        ctx.fill();
        ctx.globalAlpha = base;
        const p1 = pt(cx - size * 0.22, cy + size * 0.02);
        const p2 = pt(cx - size * 0.05, cy + size * 0.18);
        const p3 = pt(cx + size * 0.24, cy - size * 0.16);
        const l1 = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        const l2 = Math.hypot(p3.x - p2.x, p3.y - p2.y);
        const d = clamp01((k - 0.25) / 0.75) * (l1 + l2);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(1.2, size * 0.11);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        if (d <= l1) ctx.lineTo(p1.x + ((p2.x - p1.x) * d) / l1, p1.y + ((p2.y - p1.y) * d) / l1);
        else {
            ctx.lineTo(p2.x, p2.y);
            const e = (d - l1) / l2;
            ctx.lineTo(p2.x + (p3.x - p2.x) * e, p2.y + (p3.y - p2.y) * e);
        }
        if (d > 0) ctx.stroke();
    }

    // A round badge with a cross
    fail(cx: number, cy: number, size: number, k: number): void {
        if (k <= 0) return;
        const ctx = this.ctx;
        const base = ctx.globalAlpha;
        ctx.globalAlpha = base * clamp01(k * 2);
        ctx.beginPath();
        ctx.arc(cx, cy, size / 2, 0, Math.PI * 2);
        ctx.fillStyle = this.pal.tones.bad;
        ctx.fill();
        const s = size * 0.2 * clamp01(k * 1.5);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(1.2, size * 0.11);
        ctx.beginPath();
        ctx.moveTo(cx - s, cy - s);
        ctx.lineTo(cx + s, cy + s);
        ctx.moveTo(cx + s, cy - s);
        ctx.lineTo(cx - s, cy + s);
        ctx.stroke();
        ctx.globalAlpha = base;
    }

    spinner(cx: number, cy: number, r: number, tone: Tone): void {
        const ctx = this.ctx;
        ctx.strokeStyle = this.pal.tones[tone];
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        const a = this.A * 6;
        ctx.arc(cx, cy, r, a, a + Math.PI * 1.3);
        ctx.stroke();
    }

    // Blinking caret
    caret(x: number, cy: number, h: number, color: string): void {
        if (Math.sin(this.A * 7) < 0) return;
        this.ctx.fillStyle = color;
        this.ctx.fillRect(x, cy - h / 2, 1.6, h);
    }

    // ── Meters and charts ──
    bar(x: number, y: number, w: number, h: number, v: number, tone: Tone, o: { track?: string } = {}): void {
        const ctx = this.ctx;
        this.rr(x, y, w, h, h / 2);
        ctx.fillStyle = o.track ?? this.pal.track;
        ctx.fill();
        const vw = w * clamp01(v);
        if (vw <= 0.5) return;
        this.rr(x, y, Math.max(vw, h), h, h / 2);
        ctx.fillStyle = this.pal.tones[tone];
        ctx.fill();
    }

    // A line with a soft area under it. Values are 0 to 1. `upto` : share of the points drawn.
    spark(x: number, y: number, w: number, h: number, values: number[], tone: Tone, o: { upto?: number; fill?: boolean; lw?: number } = {}): void {
        const n = values.length;
        if (n < 2) return;
        const count = Math.max(2, Math.min(n, Math.floor((o.upto ?? 1) * (n - 1)) + 1));
        const ctx = this.ctx;
        const color = this.pal.tones[tone];
        const px = (i: number) => x + (w * i) / (n - 1);
        const py = (v: number) => y + h - h * clamp01(v);
        ctx.beginPath();
        ctx.moveTo(px(0), py(values[0]));
        for (let i = 1; i < count; i++) ctx.lineTo(px(i), py(values[i]));
        if (o.fill !== false) {
            ctx.lineTo(px(count - 1), y + h);
            ctx.lineTo(px(0), y + h);
            ctx.closePath();
            const grad = ctx.createLinearGradient(0, y, 0, y + h);
            grad.addColorStop(0, this.pal.tints[tone]);
            grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = grad;
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(px(0), py(values[0]));
            for (let i = 1; i < count; i++) ctx.lineTo(px(i), py(values[i]));
        }
        ctx.strokeStyle = color;
        ctx.lineWidth = o.lw ?? 1.6;
        ctx.stroke();
        this.dot(px(count - 1), py(values[count - 1]), 2.4, color);
    }

    // Arc gauge from the bottom left to the bottom right
    gauge(cx: number, cy: number, r: number, v: number, tone: Tone): void {
        const ctx = this.ctx;
        const a0 = Math.PI * 0.8;
        const a1 = Math.PI * 2.2;
        ctx.lineCap = 'round';
        ctx.lineWidth = r * 0.22;
        ctx.strokeStyle = this.pal.track;
        ctx.beginPath();
        ctx.arc(cx, cy, r, a0, a1);
        ctx.stroke();
        ctx.strokeStyle = this.pal.tones[tone];
        ctx.beginPath();
        ctx.arc(cx, cy, r, a0, a0 + (a1 - a0) * clamp01(v));
        ctx.stroke();
    }

    grid(x: number, y: number, w: number, h: number, rows: number): void {
        const ctx = this.ctx;
        ctx.strokeStyle = this.pal.grid;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let i = 0; i <= rows; i++) {
            const gy = y + (h * i) / rows;
            ctx.moveTo(x, gy);
            ctx.lineTo(x + w, gy);
        }
        ctx.stroke();
    }

    // ── Tables ──
    // Header and rows. Returns the height drawn.
    table(x: number, y: number, cols: TableCol[], rows: TableRow[], o: TableOpts = {}): number {
        const ctx = this.ctx;
        const pal = this.pal;
        const rowH = o.rowH ?? 17;
        const headH = o.head === false ? 0 : o.headH ?? 16;
        const size = o.size ?? 9;
        const width = cols.reduce((sum, c) => sum + c.w, 0);
        const colX: number[] = [];
        let cx = x;
        for (const c of cols) {
            colX.push(cx);
            cx += c.w;
        }
        const cellX = (i: number) => {
            const c = cols[i];
            if (c.align === 'right') return colX[i] + c.w - 6;
            if (c.align === 'center') return colX[i] + c.w / 2;
            return colX[i] + 6;
        };
        const base = ctx.globalAlpha;
        if (headH > 0) {
            this.rr(x, y, width, headH, 4);
            ctx.fillStyle = pal.row;
            ctx.fill();
            cols.forEach((c, i) => {
                ctx.globalAlpha = base * (o.colAlpha?.[i] ?? 1);
                this.text(c.label, cellX(i), y + headH / 2, { size: size - 0.6, weight: 700, color: pal.muted, align: c.align ?? 'left', max: c.w - 8 });
            });
            ctx.globalAlpha = base;
        }
        rows.forEach((row, r) => {
            const alpha = row.alpha ?? 1;
            if (alpha <= 0) return;
            const ry = y + headH + r * rowH + (row.dy ?? 0);
            ctx.globalAlpha = base * alpha;
            if (row.tone && (row.glow ?? 1) > 0) {
                ctx.globalAlpha = base * alpha * (row.glow ?? 1);
                this.rr(x, ry + 1, width, rowH - 2, 4);
                ctx.fillStyle = pal.tints[row.tone];
                ctx.fill();
                ctx.fillStyle = pal.tones[row.tone];
                ctx.fillRect(x, ry + 3, 2, rowH - 6);
                ctx.globalAlpha = base * alpha;
            }
            row.cells.forEach((cell, i) => {
                if (i >= cols.length) return;
                const col = cols[i];
                ctx.globalAlpha = base * alpha * (o.colAlpha?.[i] ?? 1);
                const tone = row.cellTone?.[i];
                this.text(cell, cellX(i), ry + rowH / 2, {
                    size, weight: tone ? 600 : 500, color: tone ? pal.tones[tone] : pal.text, align: col.align ?? 'left',
                    mono: col.mono, max: col.w - 9,
                });
            });
            if (row.strike && row.strike > 0) {
                ctx.globalAlpha = base * alpha;
                ctx.strokeStyle = pal.tones.bad;
                ctx.lineWidth = 1.2;
                ctx.beginPath();
                ctx.moveTo(x + 4, ry + rowH / 2);
                ctx.lineTo(x + 4 + (width - 8) * clamp01(row.strike), ry + rowH / 2);
                ctx.stroke();
            }
            // Separator
            ctx.globalAlpha = base * alpha;
            ctx.strokeStyle = pal.rowEdge;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(x + 2, ry + rowH);
            ctx.lineTo(x + width - 2, ry + rowH);
            ctx.stroke();
        });
        ctx.globalAlpha = base;
        return headH + rows.length * rowH;
    }

    // ── Code ──
    // The window of an editor, its body clipped : draw the code inside, then call pop(). Returns where the code starts.
    editorFrame(x: number, y: number, w: number, h: number, o: EditorOpts = {}): Pt {
        this.editorChrome(x, y, w, h, o);
        const ctx = this.ctx;
        ctx.save();
        ctx.beginPath();
        ctx.rect(x + 1, y + 21, w - 2, h - 22);
        ctx.clip();
        return { x: x + (o.padX ?? 12), y: y + 21 + (o.padY ?? 12) };
    }

    editor(x: number, y: number, w: number, h: number, lines: string[], o: EditorOpts = {}): void {
        this.editorChrome(x, y, w, h, o);
        const ctx = this.ctx;
        const padX = o.padX ?? 12;
        const padY = o.padY ?? 12;
        ctx.save();
        ctx.beginPath();
        ctx.rect(x + 1, y + 21, w - 2, h - 22);
        ctx.clip();
        this.code(x + padX, y + 21 + padY, lines, { ...o, max: o.max ?? w - padX * 2 });
        ctx.restore();
    }

    private editorChrome(x: number, y: number, w: number, h: number, o: EditorOpts): void {
        const ctx = this.ctx;
        const c = this.pal.code;
        this.shadow(x, y, w, h, 10);
        this.rr(x, y, w, h, 10);
        ctx.fillStyle = c.bg;
        ctx.fill();
        ctx.strokeStyle = c.edge;
        ctx.lineWidth = 1;
        ctx.stroke();
        // Bar : dots, file name, tag
        ctx.save();
        this.rr(x, y, w, h, 10);
        ctx.clip();
        ctx.fillStyle = c.bar;
        ctx.fillRect(x, y, w, 21);
        ctx.restore();
        ['#ff5f57', '#febc2e', '#28c840'].forEach((color, i) => this.dot(x + 11 + i * 9, y + 10.5, 2.8, color));
        let barEnd = x + w - 10;
        if (o.tag) {
            const tw = this.pillWidth(o.tag, { size: 8, mono: true });
            this.chip(barEnd - tw, y + 10.5, o.tag, { tone: o.tagTone ?? 'ok', size: 8, mono: true, h: 13 });
            barEnd -= tw + 6;
        }
        if (o.title) this.text(o.title, x + 40, y + 10.5, { size: 9, weight: 600, color: c.muted, mono: true, max: barEnd - x - 44 });
    }

    // Lines of code with colors, typed up to `reveal` characters
    code(x: number, y: number, lines: string[], o: CodeOpts = {}): void {
        const ctx = this.ctx;
        const c = o.onCard ? this.pal.codeOnCard : this.pal.code;
        const size = o.size ?? 10;
        const lh = o.lh ?? size * 1.55;
        const lang = o.lang ?? 'ts';
        let left = o.reveal ?? Infinity;
        const gutterW = o.gutter ? this.measure('00', size - 1, 500, true) + 10 : 0;
        const base = ctx.globalAlpha;
        let caretAt: Pt | null = null;
        lines.forEach((line, i) => {
            const ly = y + i * lh + lh / 2;
            if (o.hl === i) {
                ctx.fillStyle = o.hlTone ? this.pal.tints[o.hlTone] : c.line;
                ctx.globalAlpha = base * (o.hlTone ? 1.6 : 1);
                ctx.fillRect(x - 6, ly - lh / 2, (o.max ?? 400) + 12, lh);
                if (o.hlTone) {
                    ctx.fillStyle = this.pal.tones[o.hlTone];
                    ctx.fillRect(x - 6, ly - lh / 2, 2, lh);
                }
                ctx.globalAlpha = base;
            }
            ctx.globalAlpha = base * (o.lineAlpha ? clamp01(o.lineAlpha(i)) : 1);
            if (o.gutter) this.text(String(i + 1), x + gutterW - 10, ly, { size: size - 1, color: c.gutter, align: 'right', mono: true });
            if (left <= 0) {
                ctx.globalAlpha = base;
                return;
            }
            let tx = x + gutterW;
            const limit = o.max !== undefined ? x + o.max : Infinity;
            for (const token of this.tokenize(line, lang)) {
                if (left <= 0) break;
                let t = token.t;
                if (t.length > left) t = t.slice(0, left);
                left -= t.length;
                if (tx >= limit) break;
                const color = this.tokenColor(token.k, c);
                ctx.font = `${token.k === 'keyword' ? 600 : 500} ${size}px ${MONO_FONT}`;
                ctx.fillStyle = color;
                ctx.textAlign = 'left';
                ctx.textBaseline = 'middle';
                ctx.fillText(t, tx, ly + 0.5);
                tx += this.measure(t, size, token.k === 'keyword' ? 600 : 500, true);
            }
            left -= 1; // the line break
            caretAt = { x: tx, y: ly };
            ctx.globalAlpha = base;
        });
        ctx.globalAlpha = base;
        const at = caretAt as Pt | null;
        if (o.cursor && at) this.caret(at.x + 1, at.y, size + 2, c.fn);
    }

    // Lines of code that change : a line keeps its key, slides to its new place and fades to its new text, new lines
    // fade in lit in `tone`, gone lines fade out. `k` goes from 0 (from) to 1 (to). Returns the height of `to`.
    morph(x: number, y: number, from: MorphLine[], to: MorphLine[], k: number, o: CodeOpts & { tone?: Tone; glow?: number } = {}): number {
        const size = o.size ?? 10;
        const lh = o.lh ?? size * 1.55;
        const e = easeInOut(k);
        const ctx = this.ctx;
        const base = ctx.globalAlpha;
        const fromIndex = new Map(from.map((line, i) => [line.key, i]));
        const toIndex = new Map(to.map((line, i) => [line.key, i]));
        const draw = (line: MorphLine, index: number, alpha: number, lit: number) => {
            if (alpha <= 0) return;
            const ly = y + index * lh;
            if (lit > 0 && o.tone) {
                ctx.globalAlpha = base * lit;
                ctx.fillStyle = this.pal.tints[o.tone];
                ctx.fillRect(x - 6, ly, (o.max ?? 300) + 12, lh);
                ctx.fillStyle = this.pal.tones[o.tone];
                ctx.fillRect(x - 6, ly, 2, lh);
            }
            ctx.globalAlpha = base * alpha;
            this.code(x, ly, [line.text], { ...o, lh, reveal: undefined, cursor: false, hl: undefined });
            if (line.logo) this.logo(line.logo, x + (o.max ?? 300) - 6, ly + lh / 2, lh - 3);
            ctx.globalAlpha = base;
        };
        from.forEach((line, i) => {
            if (!toIndex.has(line.key)) draw(line, i, 1 - e, 0);
        });
        to.forEach((line, i) => {
            const was = fromIndex.get(line.key);
            if (was === undefined) {
                draw(line, i, e, (o.glow ?? 1) * e);
                return;
            }
            const old = from[was];
            const index = was + (i - was) * e;
            if (old.text === line.text) draw(line, index, 1, 0);
            else {
                draw(old, index, 1 - e, 0);
                draw(line, index, e, (o.glow ?? 1) * e);
            }
        });
        return to.length * lh;
    }

    // Characters of the code, to time the typing (line breaks count one)
    static chars(lines: string[]): number {
        return lines.reduce((sum, line) => sum + line.length + 1, 0);
    }

    private tokenColor(k: TokenKind, c: CodeColors): string {
        switch (k) {
            case 'keyword': return c.keyword;
            case 'string': return c.string;
            case 'number': return c.number;
            case 'prop': return c.prop;
            case 'fn': return c.fn;
            case 'comment': return c.comment;
            case 'punct': return c.punct;
            case 'bool': return c.bool;
            case 'type': return c.type;
            case 'muted': return c.muted;
            default: return c.text;
        }
    }

    private tokenize(line: string, lang: CodeLang): Token[] {
        const key = `${lang}|${line}`;
        let out = this.tokens.get(key);
        if (!out) {
            out = tokenizeLine(line, lang);
            this.tokens.set(key, out);
        }
        return out;
    }

    // Soft round light, drawn under the requests
    private sprite(color: string): HTMLCanvasElement {
        let canvas = this.sprites.get(color);
        if (!canvas) {
            canvas = document.createElement('canvas');
            canvas.width = 64;
            canvas.height = 64;
            const ctx = canvas.getContext('2d');
            if (ctx) {
                const glow = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
                glow.addColorStop(0, color);
                glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
                ctx.fillStyle = glow;
                ctx.fillRect(0, 0, 64, 64);
            }
            this.sprites.set(color, canvas);
        }
        return canvas;
    }
}

// ── Syntax colors : small tokenizers, enough for the snippets of the diagrams ──
function tokenizeLine(line: string, lang: CodeLang): Token[] {
    switch (lang) {
        case 'yaml': return tokenizeYaml(line);
        case 'xml': return tokenizeXml(line);
        case 'http': return tokenizeHttp(line);
        case 'plain': return [{ t: line, k: 'text' }];
        case 'cron': return tokenizeCron(line);
        case 'sh': return tokenizeShell(line);
        default: return tokenizeCode(line, lang);
    }
}

// curl lines : # comments, the command, flags, quoted strings, $VARIABLES
function tokenizeShell(line: string): Token[] {
    if (/^\s*#/.test(line)) return [{ t: line, k: 'comment' }];
    const out: Token[] = [];
    const re = /"[^"]*"?|'[^']*'?|\$[A-Za-z_]\w*|\s+|--?[A-Za-z][\w-]*|[^\s"'$]+/g;
    let command = true;
    let m: RegExpExecArray | null;
    while ((m = re.exec(line))) {
        const t = m[0];
        let k: TokenKind = 'text';
        if (/^\s+$/.test(t)) k = 'text';
        else if (t.startsWith('"') || t.startsWith('\'')) k = 'string';
        else if (t.startsWith('$')) k = 'prop';
        else if (t.startsWith('-')) k = 'keyword';
        else if (command) k = 'fn';
        if (k !== 'text' || t.trim()) command = false;
        out.push({ t, k });
    }
    return out;
}

function tokenizeCode(line: string, lang: CodeLang): Token[] {
    const out: Token[] = [];
    let i = 0;
    const push = (t: string, k: TokenKind) => {
        const last = out[out.length - 1];
        if (last && last.k === k && k !== 'string') last.t += t;
        else out.push({ t, k });
    };
    while (i < line.length) {
        const ch = line[i];
        if (ch === '/' && line[i + 1] === '/') {
            push(line.slice(i), 'comment');
            break;
        }
        if (lang === 'sql' && ch === '-' && line[i + 1] === '-') {
            push(line.slice(i), 'comment');
            break;
        }
        if (ch === '"' || ch === '\'' || ch === '`') {
            let j = i + 1;
            while (j < line.length && line[j] !== ch) j++;
            const str = line.slice(i, j + 1);
            // A key of an object : "name": or 'name':
            const after = line.slice(j + 1).trimStart();
            push(str, (lang === 'json' || lang === 'ts') && after.startsWith(':') ? 'prop' : 'string');
            i = j + 1;
            continue;
        }
        if (/[0-9]/.test(ch) && !/[A-Za-z_$]/.test(line[i - 1] ?? '')) {
            let j = i;
            while (j < line.length && /[0-9._]/.test(line[j])) j++;
            push(line.slice(i, j), 'number');
            i = j;
            continue;
        }
        if (/[A-Za-z_$]/.test(ch)) {
            let j = i;
            while (j < line.length && /[A-Za-z0-9_$]/.test(line[j])) j++;
            const word = line.slice(i, j);
            const next = line.slice(j).trimStart();
            let k: TokenKind = 'text';
            if (lang === 'sql') k = SQL_KEYWORDS.has(word) ? 'keyword' : 'text';
            else if (word === 'true' || word === 'false' || word === 'null' || word === 'undefined') k = 'bool';
            else if (TS_KEYWORDS.has(word)) k = 'keyword';
            else if (next.startsWith('(')) k = 'fn';
            else if (next.startsWith(':') && !next.startsWith('::')) k = 'prop';
            else if (/^[A-Z][A-Za-z0-9]*$/.test(word) && line[i - 1] !== '.') k = 'type';
            push(word, k);
            i = j;
            continue;
        }
        if (ch === ' ' || ch === '\t') {
            let j = i;
            while (j < line.length && (line[j] === ' ' || line[j] === '\t')) j++;
            push(line.slice(i, j), 'text');
            i = j;
            continue;
        }
        push(ch, 'punct');
        i++;
    }
    return out;
}

function tokenizeYaml(line: string): Token[] {
    const m = line.match(/^(\s*)(- )?([^:#]+?)(:)(\s*)(.*)$/);
    if (!m) {
        const dash = line.match(/^(\s*)(- )(.*)$/);
        if (dash) return [{ t: dash[1], k: 'text' }, { t: dash[2], k: 'punct' }, ...yamlValue(dash[3])];
        return [{ t: line, k: 'text' }];
    }
    const out: Token[] = [{ t: m[1], k: 'text' }];
    if (m[2]) out.push({ t: m[2], k: 'punct' });
    out.push({ t: m[3], k: 'fn' }, { t: m[4], k: 'punct' }, { t: m[5], k: 'text' });
    return out.concat(yamlValue(m[6]));
}

function yamlValue(v: string): Token[] {
    if (!v) return [];
    if (/^-?[0-9.]+$/.test(v)) return [{ t: v, k: 'number' }];
    if (v === 'true' || v === 'false' || v === 'null') return [{ t: v, k: 'bool' }];
    if (v.startsWith('"') || v.startsWith('\'')) return [{ t: v, k: 'string' }];
    return [{ t: v, k: 'string' }];
}

function tokenizeXml(line: string): Token[] {
    const out: Token[] = [];
    const re = /(<\/?)([A-Za-z_?][\w.:-]*)([^>]*?)(\/?>|\?>)|([^<]+)/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(line))) {
        if (m[5] !== undefined) {
            const text = m[5];
            out.push({ t: text, k: text.trim() && /^-?[0-9.]+$/.test(text.trim()) ? 'number' : text.trim() === 'true' || text.trim() === 'false' ? 'bool' : 'text' });
        } else {
            out.push({ t: m[1], k: 'punct' }, { t: m[2], k: 'prop' });
            if (m[3]) out.push({ t: m[3], k: 'type' });
            out.push({ t: m[4], k: 'punct' });
        }
    }
    return out;
}

function tokenizeHttp(line: string): Token[] {
    const first = line.split(' ')[0];
    if (HTTP_METHODS.has(first)) return [{ t: first, k: 'keyword' }, { t: line.slice(first.length), k: 'text' }];
    const header = line.match(/^([\w-]+)(:)(.*)$/);
    if (header) return [{ t: header[1], k: 'prop' }, { t: header[2], k: 'punct' }, { t: header[3], k: 'string' }];
    return tokenizeCode(line, 'json');
}

function tokenizeCron(line: string): Token[] {
    return line.split(/(\s+)/).map(part => ({ t: part, k: /\s/.test(part) ? 'text' : /^[0-9*/,-]+$/.test(part) ? 'number' : 'muted' }));
}
