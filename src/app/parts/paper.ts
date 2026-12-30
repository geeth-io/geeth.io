// The paper the pop-up book is made of: tones taken from the theme, cards with a light cut edge, and simple shapes.

import { Color, ExtrudeGeometry, Group, Mesh, MeshLambertMaterial, Shape } from 'three';
import type { BufferGeometry, Material, Texture } from 'three';

/** The theme's colors as three.js reads them: the darkest, the accent and what is written on it, a second color, the paper,
 * the chart colors, and the heading font. */
export interface Colors { night: string; accent: string; onAccent: string; second: string; light: string; marks: string[]; font: string }

export type Tone = 'paper' | 'edge' | 'soft' | 'line' | 'accent' | 'deep' | 'ribbon' | 'ink' | 'one' | 'two';
export type Point = [x: number, y: number];

export interface Kit {
  look(tone: Tone): MeshLambertMaterial;
  /** A card of thick paper: it stands in x and y, from z = 0 to its thickness. */
  card(points: Point[], tone: Tone, z?: number, thick?: number): Mesh;
  /** What must be freed at the end. */
  keep<T extends { dispose(): void }>(one: T): T;
  /** Draws again with other colors: textures register here. */
  painted(draw: (colors: Colors) => void): void;
  paint(colors: Colors): void;
  dispose(): void;
}

export function createKit(): Kit {
  const looks = new Map<Tone, MeshLambertMaterial>(), waste: { dispose(): void }[] = [], draws: ((colors: Colors) => void)[] = [];
  const keep = <T extends { dispose(): void }>(one: T): T => { waste.push(one); return one; };
  const look = (tone: Tone) => {
    let one = looks.get(tone);
    if (!one) looks.set(tone, (one = keep(new MeshLambertMaterial())));
    return one;
  };
  return {
    look, keep,
    card(points, tone, z = 0, thick = 0.045) {
      const shape = new Shape();
      points.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)));
      const geometry: BufferGeometry = keep(new ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false, curveSegments: 1 }));
      // The face has the tone, the cut edge shows the paper.
      const mesh = new Mesh(geometry, [look(tone), look('edge')] as Material[]);
      mesh.position.z = z;
      mesh.castShadow = mesh.receiveShadow = true;
      return mesh;
    },
    painted(draw) { draws.push(draw); },
    paint(colors) {
      const night = new Color(colors.night), accent = new Color(colors.accent), second = new Color(colors.second), light = new Color(colors.light);
      const tones: Record<Tone, Color> = {
        paper: light.clone(),
        edge: light.clone().lerp(new Color(1, 1, 1), 0.55),
        soft: light.clone().lerp(accent, 0.2),
        line: light.clone().lerp(accent, 0.42),
        accent: accent.clone(),
        deep: accent.clone().lerp(night, 0.45),
        ribbon: second.clone(),
        ink: night.clone().lerp(accent, 0.2),
        one: new Color(colors.marks[1] ?? colors.second),
        two: new Color(colors.marks[2] ?? colors.accent),
      };
      for (const [tone, color] of Object.entries(tones)) look(tone as Tone).color.copy(color);
      for (const draw of draws) draw(colors);
    },
    dispose() { for (const one of waste) one.dispose(); },
  };
}

/** A texture drawn on a canvas, redrawn when the theme changes. */
export function drawn(kit: Kit, texture: Texture, draw: (colors: Colors) => void): void {
  kit.keep(texture);
  kit.painted((colors) => { draw(colors); texture.needsUpdate = true; });
}

export const box = (width: number, height: number, x = 0, y = 0): Point[] => [[x - width / 2, y], [x + width / 2, y], [x + width / 2, y + height], [x - width / 2, y + height]];
export const disc = (radius: number, x: number, y: number, sides = 14): Point[] => Array.from({ length: sides }, (_, i) => [x + Math.cos((i / sides) * Math.PI * 2) * radius, y + Math.sin((i / sides) * Math.PI * 2) * radius]);
/** A strip of even width along a line, such as the ribbon. */
export function strip(line: Point[], width: number): Point[] {
  const side = (sign: number) => line.map(([x, y], i): Point => {
    const [ax, ay] = line[Math.max(0, i - 1)]!, [bx, by] = line[Math.min(line.length - 1, i + 1)]!;
    const long = Math.hypot(bx - ax, by - ay) || 1;
    return [x - ((by - ay) / long) * (width / 2) * sign, y + ((bx - ax) / long) * (width / 2) * sign];
  });
  return [...side(1), ...side(-1).reverse()];
}
export const group = (...children: (Mesh | Group)[]) => { const one = new Group(); if (children.length) one.add(...children); return one; };
