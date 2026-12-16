import { ChangeDetectionStrategy, Component, Input, OnChanges } from '@angular/core';
import { POD_GAP, POD_W, resolveLayout } from '../diagram/diagram.geometry';
import { LOGO_COLORS } from '../diagram/diagram.theme';
import { GroupKind, LinkStyle, NodeKind, SceneDef, Tone } from '../diagram/diagram.types';

interface Shape { x: number; y: number; w: number; h: number; r: number; }
interface Frame extends Shape { kind: GroupKind; tone: Tone | null; ghost: boolean; }
interface Wire { points: string; style: LinkStyle; }
interface Tile extends Shape { kind: NodeKind; dot: string; tone: Tone | null; pods: Shape[]; ghost: boolean; }

/**
 * Blueprint of an architecture : its servers, clusters, regions and wires, drawn in SVG from the geometry of
 * its live diagram. Rendered on the server, so the list of architectures shows them without JavaScript.
 */
@Component({
    selector: 'app-arch-blueprint',
    standalone: true,
    templateUrl: './blueprint.component.html',
    styleUrl: './blueprint.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BlueprintComponent implements OnChanges {
    @Input({ required: true }) scene!: SceneDef;
    @Input() tall = false;

    viewBox = '0 0 100 100';
    frames: Frame[] = [];
    wires: Wire[] = [];
    tiles: Tile[] = [];

    ngOnChanges(): void {
        const g = resolveLayout(this.scene, this.tall);
        this.viewBox = `0 0 ${g.W} ${g.H}`;
        this.frames = this.scene.groups
            .map(def => {
                const b = g.groups.get(def.id);
                if (!b) return null;
                const r = def.kind === 'region' ? 22 : def.kind === 'vps' ? 14 : 12;
                return { x: b.x, y: b.y, w: b.w, h: b.h, r, kind: def.kind, tone: def.tone ?? null, ghost: !!def.ghost };
            })
            .filter((frame): frame is Frame => !!frame)
            .sort((a, b) => (a.kind === 'region' ? 0 : 1) - (b.kind === 'region' ? 0 : 1));
        this.wires = g.links.filter(link => !link.hidden).map(link => ({ points: link.pts.map(p => `${p.x},${p.y}`).join(' '), style: link.style }));
        this.tiles = this.scene.nodes
            .filter(def => !def.off)
            .map(def => {
                const b = g.nodes.get(def.id);
                if (!b) return null;
                const pods: Shape[] = [];
                if (def.kind === 'am' && !def.ghost) {
                    const n = def.threads ?? 4;
                    const podW = Math.min(POD_W, (b.w - 24 - (n - 1) * POD_GAP) / n);
                    const total = n * podW + (n - 1) * POD_GAP;
                    for (let i = 0; i < n; i++) pods.push({ x: b.cx - total / 2 + i * (podW + POD_GAP), y: b.y + 29, w: podW, h: 31, r: 4 });
                }
                // A client pill is about as wide as its text
                const w = def.kind === 'client' ? Math.min(b.w, 34 + def.label.length * 6.3) : b.w;
                return {
                    x: b.cx - w / 2, y: b.y, w, h: b.h,
                    r: def.kind === 'client' ? b.h / 2 : def.kind === 'am' ? 12 : 10,
                    kind: def.kind,
                    // Logo color of a database, color of the icon of a tile
                    dot: def.logo ? LOGO_COLORS[def.logo] : def.kind === 'tile' ? `var(--bp-${def.tone ?? 'info'})` : '',
                    tone: def.tone ?? null,
                    pods,
                    ghost: !!def.ghost,
                };
            })
            .filter((tile): tile is Tile => !!tile);
    }
}
