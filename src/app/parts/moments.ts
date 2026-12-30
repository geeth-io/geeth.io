// The moment of each scene, written on a small paper tag that stands up with it or lies among the loose papers.

import { CanvasTexture, Mesh, MeshLambertMaterial, PlaneGeometry, SRGBColorSpace } from 'three';
import { iconParts } from '@geeth.io/icons';

import { drawn } from './paper.ts';
import type { Kit } from './paper.ts';

/** A tag, "width" wide and about a third as high, with its bottom edge at y = 0. */
export function moment(kit: Kit, words: string, icon: string, width = 1.7, strong = false): Mesh {
  const paper = document.createElement('canvas');
  paper.width = 512;
  paper.height = 174;
  const texture = new CanvasTexture(paper);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  drawn(kit, texture, (colors) => {
    const pen = paper.getContext('2d')!;
    const ground = strong ? colors.accent : colors.light, ink = strong ? colors.onAccent : colors.night;
    pen.fillStyle = ground;
    pen.fillRect(0, 0, 512, 174);
    pen.lineWidth = 8;
    pen.strokeStyle = strong ? colors.onAccent : colors.accent;
    pen.strokeRect(12, 12, 488, 150);
    pen.save();
    pen.translate(34, 41);
    pen.scale(92 / 24, 92 / 24);
    Object.assign(pen, { strokeStyle: strong ? ink : colors.accent, lineWidth: 1.8, lineCap: 'round', lineJoin: 'round' });
    for (const [part, path] of iconParts(icon)) if (part !== 'tone') pen.stroke(new Path2D(path));
    pen.restore();
    pen.fillStyle = ink;
    pen.textBaseline = 'middle';
    pen.textAlign = 'center';
    pen.font = `700 56px ${colors.font}`;
    pen.fillText(words, 320, 91, 340);
  });
  const geometry = kit.keep(new PlaneGeometry(width, width * 0.34).translate(0, width * 0.17, 0));
  const mesh = new Mesh(geometry, kit.keep(new MeshLambertMaterial({ map: texture })));
  mesh.castShadow = true;
  return mesh;
}
