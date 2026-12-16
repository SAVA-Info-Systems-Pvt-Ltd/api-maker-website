import { Kit, pt } from '../feature-kit';
import { FeatureLog, FeatureScene, Frame, Tone, pulse, ramp, typed } from '../feature-scene';

/*
 * Health Check AI Reporting : the numbers of Analytics, checked on a schedule, explained by an AI model, mailed.
 *
 *   schedule ─▶ Analytics (calls, errors, p95, servers) ─▶ checks ─▶ send ? ─▶ model (OpenAI, Claude, Gemini…) ─▶ mail
 *
 * From the backend (am-core/src/ai : snapshot.rs reads the routes of Analytics and runs the checks, runner.rs decides,
 * client.rs asks the model and logs the call, mail/templates/health_report.rs writes the mail). The numbers are the
 * examples of the docs page : 12,000 calls, 3.5 % errors, POST /pay failing 12 % of its calls.
 */

interface Box { x: number; y: number; w: number; h: number; }

interface Layout {
    compact: boolean;
    numbers: Box;
    checks: Box;
    model: Box;
    mail: Box;
}

const WIDE: Layout = {
    compact: false,
    numbers: { x: 16, y: 14, w: 230, h: 200 },
    checks: { x: 16, y: 226, w: 230, h: 190 },
    model: { x: 262, y: 14, w: 482, h: 168 },
    mail: { x: 262, y: 194, w: 482, h: 222 },
};

const COMPACT: Layout = {
    compact: true,
    numbers: { x: 12, y: 10, w: 356, h: 150 },
    checks: { x: 12, y: 172, w: 356, h: 176 },
    model: { x: 12, y: 360, w: 356, h: 168 },
    mail: { x: 12, y: 540, w: 356, h: 174 },
};

const NUMBERS: [string, string, Tone][] = [
    ['calls', '12,000', 'req'],
    ['errors', '3.5 %', 'warn'],
    ['p95', '420 ms', 'ok'],
    ['servers', '2 · memory 61 %', 'ok'],
];

const CHECKS: [string, string, Tone][] = [
    ['error rate', '3.5 % > 2 % · WARNING', 'warn'],
    ['POST /pay', '12 % errors · WARNING', 'warn'],
    ['p95', '420 ms · fine', 'ok'],
    ['servers', 'memory, disk, delay · fine', 'ok'],
];

const AI_LINES = [
    '## Summary',
    'Payments fail more than usual: POST /pay lost 108 calls.',
    '## What needs attention',
    '- [WARNING] POST /pay · 12 % errors. Fix: check the gateway key.',
    '## Recommendations',
    '1. Add a retry to the call of the payment gateway.',
];

const T = { read: 0.3, every: 0.35, decide: 1.2, ask: 0.5, typed: 1.0, mail: 0.6 };

export const AI_REPORTING: FeatureScene = {
    id: 'ai-reporting',
    aria: 'Diagram of Health Check AI Reporting in API Maker: on a schedule, a report reads the numbers Analytics collected, such as '
        + '12,000 calls with 3.5 percent errors and a p95 of 420 milliseconds. Its checks find two warnings: the error rate is over 2 '
        + 'percent and POST /pay fails 12 percent of its calls. Because the report sends on problems, an AI model is asked: it writes a '
        + 'summary, what needs attention and what to fix. The mail then goes to the team, with its tokens and its cost.',
    wide: [760, 430],
    compact: [380, 726],
    steps: [
        {
            label: 'Numbers',
            icon: 'fa-chart-line',
            title: 'It reads what Analytics already counts.',
            text: 'On its schedule, a report reads the calls, errors, latency, servers and admins of its window: the last hour, day or week.',
            duration: 4.2,
            stillAt: 3.8,
        },
        {
            label: 'Checks',
            icon: 'fa-stethoscope',
            title: 'Checks find the problems, with no AI.',
            text: 'Error rates, p95, failing and slow APIs, traffic that fell, servers short of memory. Each check has your threshold.',
            duration: 4.4,
            stillAt: 4,
        },
        {
            label: 'Decide',
            icon: 'fa-bell',
            title: 'You choose when to be told.',
            text: 'Every time, when something is wrong, or only for critical problems. Nothing to tell: no mail, no model, no token.',
            duration: 3.6,
            stillAt: 3.2,
        },
        {
            label: 'AI explains',
            icon: 'fa-wand-magic-sparkles',
            title: 'AI says what it means and what to fix.',
            text: 'OpenAI, Claude, Gemini, Grok, Mistral or DeepSeek, with your key. Keep the prompt of API Maker, add your instructions, or write your own.',
            duration: 5.2,
            stillAt: 4.8,
        },
        {
            label: 'Mail',
            icon: 'fa-envelope-open-text',
            title: 'A clear mail, with its cost.',
            text: 'The numbers beside the window before, the checks, the analysis and the APIs to look at. Every run and every call is kept with its tokens.',
            duration: 4.4,
            stillAt: 4,
        },
    ],
    legend: [['req', 'Numbers'], ['warn', 'Warning'], ['ok', 'Fine'], ['event', 'AI']],
    metrics: [
        { label: 'Verdict', unit: 'of the checks', initial: '—', value: f => (f.step >= 2 ? 'Needs a look' : f.step === 1 ? 'checking' : '—') },
        { label: 'Tokens', unit: 'read · written', initial: '0', value: f => (f.step >= 3 ? '3.4k · 650' : '0') },
        { label: 'Cost', unit: 'of this run', initial: '$0', value: f => (f.step >= 3 ? '$0.0021' : '$0') },
        { label: 'Code', unit: 'to write', initial: '0', value: () => '0' },
    ],
    logs: (s: number[]): FeatureLog[] => [
        { at: s[0] + 0.4, text: 'schedule · Hourly problems · the last hour', tone: 'info' },
        { at: s[1] + T.read + 2 * T.every, text: 'check · POST /pay fails 12 % of its calls', tone: 'warn' },
        { at: s[2] + T.decide, text: 'verdict DEGRADED · sends on problems · the mail goes', tone: 'warn' },
        { at: s[3] + T.ask + T.typed, text: 'gpt-5-mini · 3,412 read · 650 written · $0.0021', tone: 'event' },
        { at: s[4] + T.mail, text: 'mail sent to ops@acme.com', tone: 'ok' },
    ],
    draw,
};

function draw(k: Kit, f: Frame): void {
    const L = f.compact ? COMPACT : WIDE;
    drawWires(k, f, L);
    drawNumbers(k, f, L);
    drawChecks(k, f, L);
    drawModel(k, f, L);
    drawMail(k, f, L);
}

// ── Wires ─────────────────────────────────────────────────────
function drawWires(k: Kit, f: Frame, L: Layout): void {
    const n = L.numbers;
    const c = L.checks;
    const m = L.model;
    const toChecks = [pt(n.x + n.w / 2, n.y + n.h), pt(n.x + n.w / 2, c.y)];
    const toModel = L.compact
        ? [pt(c.x + c.w / 2, c.y + c.h), pt(c.x + c.w / 2, m.y)]
        : [pt(c.x + c.w, c.y + 40), pt(m.x - 8, c.y + 40), pt(m.x - 8, m.y + m.h / 2), pt(m.x, m.y + m.h / 2)];
    const toMail = L.compact
        ? [pt(m.x + m.w / 2, m.y + m.h), pt(m.x + m.w / 2, L.mail.y)]
        : [pt(m.x + m.w / 2, m.y + m.h), pt(m.x + m.w / 2, L.mail.y)];
    k.wire(toChecks, { flow: 'req', active: f.step >= 1 ? 0.6 : 0.3 });
    k.wire(toModel, { flow: 'event', active: f.step >= 3 ? 0.6 : 0.2 });
    k.wire(toMail, { flow: 'ok', active: f.step >= 4 ? 0.6 : 0.2 });
    if (f.step === 1) k.flight(toChecks, f.T, f.s[1] + 0.05, 0.35, 'req');
    if (f.step === 3) k.flight(toModel, f.T, f.s[3] + 0.05, 0.45, 'event');
    if (f.step === 4) k.flight(toMail, f.T, f.s[4] + 0.05, 0.4, 'ok');
}

// ── The numbers of Analytics ──────────────────────────────────
function drawNumbers(k: Kit, f: Frame, L: Layout): void {
    const b = L.numbers;
    const c = L.compact;
    k.card(b.x, b.y, b.w, b.h, { title: 'Analytics · last hour', icon: 'chart-line', tone: 'req', glow: pulse(f.T, f.s[0] + T.read, 0.8) });
    const rowH = c ? 26 : 36;
    NUMBERS.forEach(([name, value, tone], i) => {
        const y = b.y + (c ? 44 : 52) + i * rowH;
        const a = f.step > 0 ? 1 : ramp(f.T, f.s[0] + T.read + i * T.every, 0.25);
        k.push(0.25 + 0.75 * a);
        k.text(name, b.x + 14, y, { size: c ? 8.2 : 8.8, weight: 600, color: k.pal.muted });
        k.text(value, b.x + b.w - 14, y, { size: c ? 9 : 10, weight: 700, color: k.tone(tone), align: 'right', mono: true });
        k.pop();
    });
}

// ── The checks ────────────────────────────────────────────────
function drawChecks(k: Kit, f: Frame, L: Layout): void {
    const b = L.checks;
    const c = L.compact;
    const decided = f.step >= 2;
    k.core(b.x, b.y, b.w, b.h, { sub: decided ? 'verdict: needs a look' : 'checks' });
    const rowH = c ? 30 : 32;
    CHECKS.forEach(([name, text, tone], i) => {
        const y = b.y + (c ? 44 : 46) + i * rowH;
        const a = f.step > 1 ? 1 : f.step === 1 ? ramp(f.T, f.s[1] + T.read + i * T.every, 0.25) : 0.2;
        k.push(0.3 + 0.7 * a);
        k.rr(b.x + 10, y - (rowH - 8) / 2, b.w - 20, rowH - 8, 6);
        k.ctx.fillStyle = a > 0.5 ? k.tint(tone) : k.pal.row;
        k.ctx.fill();
        k.dot(b.x + 22, y, 6, k.tone(tone));
        k.text(name, b.x + 34, y - 6, { size: c ? 7.8 : 8.2, weight: 700, color: k.pal.text });
        k.text(text, b.x + 34, y + 7, { size: c ? 7 : 7.4, weight: 600, mono: true, color: k.tone(tone), max: b.w - 46 });
        k.pop();
    });
    if (f.step === 2) {
        const flash = pulse(f.T, f.s[2] + T.decide, 0.9);
        k.chip(b.x + 12, b.y + b.h - 18, 'sends on problems → the mail goes', { size: 7.6, tone: 'warn', solid: flash > 0.3 });
    }
}

// ── The model ─────────────────────────────────────────────────
function drawModel(k: Kit, f: Frame, L: Layout): void {
    const b = L.model;
    const c = L.compact;
    const asked = f.step >= 3;
    k.card(b.x, b.y, b.w, b.h, { title: asked ? 'AI · gpt-5-mini' : 'AI model', icon: 'wand-magic-sparkles', tone: 'event', glow: asked ? pulse(f.T, f.s[3] + T.ask, 0.8) : 0 });
    if (!asked) {
        k.text(f.step === 2 ? 'asked only when the mail goes' : 'waiting for the checks', b.x + 14, b.y + 52, { size: 8.6, weight: 600, color: k.pal.muted });
        return;
    }
    const start = f.s[3] + T.ask;
    const lh = c ? 18 : 19;
    AI_LINES.forEach((line, i) => {
        const t0 = start + i * (T.typed / 2);
        const shown = f.step > 3 ? line.length : typed(f.T, t0, 70, line.length);
        if (shown <= 0) return;
        const heading = line.startsWith('##');
        const tone: Tone = line.includes('[WARNING]') ? 'warn' : heading ? 'event' : 'info';
        k.text(line.slice(0, shown), b.x + 14, b.y + (c ? 44 : 46) + i * lh, {
            size: heading ? (c ? 8 : 8.6) : (c ? 7.4 : 8),
            weight: heading ? 700 : 600,
            color: heading || tone === 'warn' ? k.tone(tone) : k.pal.text,
            max: b.w - 28,
        });
    });
}

// ── The mail ──────────────────────────────────────────────────
function drawMail(k: Kit, f: Frame, L: Layout): void {
    const b = L.mail;
    const c = L.compact;
    const sent = f.step >= 4;
    k.card(b.x, b.y, b.w, b.h, { title: 'Mail', icon: 'envelope-open-text', tone: 'ok', glow: sent ? pulse(f.T, f.s[4] + T.mail, 0.9) : 0 });
    if (!sent) {
        k.text('…', b.x + 14, b.y + 52, { size: 10, weight: 700, color: k.pal.muted });
        return;
    }
    const a = ramp(f.T, f.s[4] + T.mail, 0.4);
    k.push(a);
    k.text('⚠️ Hourly problems: 2 problems', b.x + 14, b.y + 50, { size: c ? 9 : 10, weight: 700, color: k.pal.text, max: b.w - 28 });
    k.text('to ops@acme.com', b.x + 14, b.y + 68, { size: 7.8, weight: 600, color: k.pal.muted });
    const tiles: [string, string, Tone][] = [['Calls', '12,000', 'req'], ['Errors', '3.5 %', 'warn'], ['p95', '420 ms', 'ok'], ['AI', '$0.0021', 'event']];
    const tw = (b.w - 28 - 3 * 8) / 4;
    tiles.forEach(([label, value, tone], i) => {
        const x = b.x + 14 + i * (tw + 8);
        const y = b.y + (c ? 84 : 88);
        k.rr(x, y, tw, c ? 40 : 46, 7);
        k.ctx.fillStyle = k.tint(tone);
        k.ctx.fill();
        k.text(label, x + 8, y + 13, { size: 7.2, weight: 700, color: k.pal.muted });
        k.text(value, x + 8, y + (c ? 29 : 32), { size: c ? 8.4 : 9.4, weight: 700, color: k.tone(tone), max: tw - 12, mono: true });
    });
    const ly = b.y + (c ? 140 : 152);
    k.text('Checks · What the AI says · APIs with errors · Servers', b.x + 14, ly, { size: c ? 7.4 : 8, weight: 600, color: k.pal.text, max: b.w - 28 });
    k.text('3,412 tokens read · 650 written · about $0.0021', b.x + 14, ly + 18, { size: c ? 7.2 : 7.6, weight: 600, mono: true, color: k.tone('event'), max: b.w - 28 });
    k.pop();
}
