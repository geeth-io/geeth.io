// The scenes that stand up from the pages. A scene is a set of parts, each on a hinge along the page: flat when the
// book is closed, upright when its spread is open. A spread is 8 wide (x from -4 to 4, the fold at 0) and 5.6 deep
// (z from -2.8 at the back to 2.8). Parts further back are taller and rise first, so that nothing meets another.
// The ribbon of the bookmark runs through every scene: a chart line, a road, a string, a frame.

import { Group } from 'three';

import { moment } from './moments.ts';
import { box, disc, group, strip } from './paper.ts';
import type { Kit, Point, Tone } from './paper.ts';

export type SceneName = 'finance' | 'accounting' | 'payroll' | 'hrms' | 'supply-chain' | 'crm' | 'projects' | 'devops' | 'people' | 'flow' | 'maya';

interface Part { hinge: Group; x: number; lag: number }
export interface Scene {
  group: Group;
  parts: Part[];
  /** What is printed flat on the page. It appears as the parts stand. */
  flat: Group;
  /** The small movement of the scene. local is how far past the middle of its chapter the visitor is. */
  move(local: number, time: number): void;
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const ease = (value: number) => { const x = clamp(value); return x * x * (3 - 2 * x); };

interface Build {
  kit: Kit;
  /** A part that stands up at (x, z). Its children are placed from the middle of its foot. */
  up(x: number, z: number, ...children: Parameters<typeof group>): Group;
  down(...children: Parameters<typeof group>): void;
  moves: ((local: number, time: number) => void)[];
}

/** A person cut from paper: a head and a coat. */
const person = (kit: Kit, x: number, y: number, size: number, tone: Tone, z = 0) => group(
  kit.card([[x - 0.22 * size, y], [x + 0.22 * size, y], [x + 0.14 * size, y + 0.5 * size], [x - 0.14 * size, y + 0.5 * size]], tone, z),
  kit.card(disc(0.14 * size, x, y + 0.67 * size), 'soft', z),
);
const envelope = (kit: Kit, z: number) => group(
  kit.card(box(0.42, 0.28), 'edge', z),
  kit.card([[-0.21, 0.28], [0.21, 0.28], [0, 0.11]], 'accent', z + 0.05, 0.02),
);

/** Columns of figures that rise like a town, with the ribbon as the line of the chart. */
function skyline({ kit, up }: Build, x: number): void {
  const back = up(x, -1.9);
  [[-1.2, 2.3], [-0.35, 3], [0.55, 2.6], [1.3, 3.4]].forEach(([at, high], i) => {
    back.add(kit.card(box(0.7, high!, at), i % 2 ? 'soft' : 'line'));
    for (let y = 0.35; y < high! - 0.3; y += 0.45) back.add(kit.card(box(0.42, 0.14, at, y), 'edge', 0.05, 0.02));
  });
  const front = up(x, -0.7);
  ([[-1.1, 0.8, 'accent'], [-0.35, 1.3, 'one'], [0.4, 1.1, 'two'], [1.15, 1.9, 'deep']] as const).forEach(([at, high, tone]) => front.add(kit.card(box(0.5, high, at), tone)));
  const line = up(x, 0.3);
  const points: Point[] = [[-1.5, 0.5], [-0.8, 0.95], [-0.2, 0.75], [0.5, 1.45], [1.45, 2.15]];
  line.add(kit.card(box(0.1, 0.5, -1.5), 'line'), kit.card(box(0.1, 2.15, 1.45), 'line'), kit.card(strip(points, 0.13), 'ribbon', 0.05));
  for (const [px, py] of points) line.add(kit.card(disc(0.11, px, py), 'edge', 0.1));
}

/** Invoices that slide into the slots of a rack. */
function slots({ kit, up, moves }: Build, x: number): void {
  const rack = up(x, -1.2, kit.card(box(2.4, 1.7), 'deep'));
  const invoices = [-0.75, 0, 0.75].map((at) => {
    rack.add(kit.card(box(0.62, 0.09, at, 1.55), 'ink', 0.05, 0.02));
    const one = group(kit.card(box(0.56, 0.78), 'edge'), kit.card(box(0.38, 0.07, 0, 0.55), 'accent', 0.05, 0.02), kit.card(box(0.38, 0.05, 0, 0.4), 'line', 0.05, 0.02), kit.card(box(0.38, 0.05, 0, 0.27), 'line', 0.05, 0.02));
    one.position.set(at, 0, 0.09);
    rack.add(one);
    return one;
  });
  // The front of the rack hides what has gone in.
  rack.add(kit.card(box(2.4, 0.55), 'accent', 0.16));
  moves.push((local, time) => invoices.forEach((one, i) => { one.position.y = 1.55 - 1.35 * ease((local + 0.3 - i * 0.07) / 0.22) + Math.sin(time * 1.3 + i) * 0.015; }));
}

/** A balance that comes to rest level. */
function balance({ kit, up, moves }: Build, x: number, z: number, size = 1): void {
  const stand = up(x, z, kit.card([[-0.45, 0], [0.45, 0], [0.12, 0.2], [-0.12, 0.2]], 'deep'), kit.card(box(0.13, 1.5, 0, 0.1), 'deep'));
  stand.scale.setScalar(size);
  const beam = group(kit.card(box(1.9, 0.09, 0, -0.045), 'accent'), kit.card(disc(0.12, 0, 0), 'ribbon', 0.05));
  beam.position.set(0, 1.6, 0.05);
  const pans = [-0.9, 0.9].map((at) => {
    const pan = group(kit.card(strip([[-0.33, -0.62], [0, 0], [0.33, -0.62]], 0.035), 'ink'), kit.card([[-0.42, -0.62], [0.42, -0.62], [0.26, -0.78], [-0.26, -0.78]], 'accent'));
    pan.add(kit.card(box(0.3, 0.2, 0, -0.62), at < 0 ? 'ribbon' : 'soft', 0.05));
    pan.position.z = 0.11;
    stand.add(pan);
    return { pan, at };
  });
  stand.add(beam);
  moves.push((local, time) => {
    const tilt = 0.26 * (1 - ease((local + 0.3) / 0.35)) * Math.cos(local * 18) + Math.sin(time * 0.9) * 0.012;
    beam.rotation.z = tilt;
    for (const { pan, at } of pans) pan.position.set(Math.cos(tilt) * at, 1.6 + Math.sin(tilt) * at, 0.11);
  });
}

/** An office cut open like a dolls' house, one person at each desk and one envelope for each. */
function office({ kit, up, moves }: Build, x: number): void {
  const floors = 3, high = floors * 0.95;
  const walls = up(x, -1.6, kit.card(box(4.6, high), 'soft'), kit.card([[-2.55, high], [2.55, high], [0, high + 0.85]], 'accent', 0.02), kit.card(box(0.35, 0.55, 1.4, high + 0.3), 'deep'));
  walls.add(kit.card(disc(0.17, 0, high + 0.3), 'edge', 0.08));
  const letters: Group[] = [], coats: Tone[] = ['accent', 'one', 'two'];
  for (let floor = 0; floor < floors; floor++) {
    const y = floor * 0.95;
    walls.add(kit.card(box(4.6, 0.09, 0, y), 'deep', 0.06));
    for (const [seat, at] of [-1.45, 0.05, 1.55].entries()) {
      walls.add(kit.card(box(0.55, 0.45, at - 0.35, y + 0.38), 'edge', 0.05, 0.02));
      walls.add(person(kit, at + 0.05, y + 0.09, 0.82, coats[(floor + seat) % 3]!, 0.1));
      walls.add(kit.card(box(0.7, 0.07, at, y + 0.32), 'ink', 0.16), kit.card(box(0.06, 0.24, at - 0.28, y + 0.09), 'ink', 0.16), kit.card(box(0.06, 0.24, at + 0.28, y + 0.09), 'ink', 0.16));
      const letter = envelope(kit, 0.22);
      letter.position.set(at - 0.18, y + 0.39, 0);
      walls.add(letter);
      letters.push(letter);
    }
  }
  moves.push((local, time) => letters.forEach((one, i) => {
    const come = ease((local + 0.25 - i * 0.02) / 0.15), y = Math.floor(i / 3) * 0.95 + 0.39;
    one.position.y = y + (1 - come) * 0.3 + Math.max(0, Math.sin(time * 1.6 - i * 0.7)) * 0.03;
    one.scale.setScalar(Math.max(0.001, 0.62 * come));
  }));
}

/** Stacks of coins and a large envelope with a payslip coming out. */
function pay({ kit, up, moves }: Build, x: number): void {
  const coins = up(x - 1.9, -0.5);
  [[-0.5, 6], [0.2, 9], [0.9, 4]].forEach(([at, count]) => { for (let i = 0; i < count!; i++) coins.add(kit.card(box(0.58, 0.14, at, i * 0.17), i % 2 ? 'ribbon' : 'accent')); });
  const big = up(x + 0.9, -1.4, kit.card(box(2.6, 1.6), 'deep'));
  const slip = group(kit.card(box(2.1, 1.9), 'edge'), kit.card(box(1.5, 0.14, 0, 1.55), 'accent', 0.05, 0.02));
  for (let i = 0; i < 4; i++) slip.add(kit.card(box(0.9, 0.08, -0.35, 1.25 - i * 0.22), 'line', 0.05, 0.02), kit.card(box(0.4, 0.08, 0.6, 1.25 - i * 0.22), 'soft', 0.05, 0.02));
  slip.position.z = 0.07;
  big.add(slip, kit.card([[-1.3, 0], [1.3, 0], [1.3, 1.6], [0, 0.75], [-1.3, 1.6]], 'accent', 0.16));
  moves.push((local, time) => { slip.position.y = 0.1 + 0.8 * ease((local + 0.3) / 0.3) + Math.sin(time * 1.1) * 0.02; });
}

/** A crane, containers, shelves, and a truck on a road of ribbon. */
function harbour({ kit, up, down, moves }: Build): void {
  const crane = up(-2.6, -1.9, kit.card([[-0.5, 0], [-0.25, 0], [0, 3.2], [-0.2, 3.2]], 'deep'), kit.card([[0.5, 0], [0.25, 0], [0, 3.2], [0.2, 3.2]], 'deep'));
  for (let y = 0.5; y < 2.8; y += 0.55) crane.add(kit.card(box(0.7 - y * 0.2, 0.08, 0, y), 'deep'));
  crane.add(kit.card(box(3.3, 0.2, 0.9, 3.1), 'accent', 0.05), kit.card(box(0.55, 0.45, -0.85, 2.85), 'ink', 0.1), kit.card(box(0.3, 0.35, 0, 3.25), 'accent', 0.1));
  const rope = group(kit.card(box(0.035, -1), 'ink'));
  rope.position.set(2.2, 3.1, 0.11);
  const load = group(kit.card(box(0.95, 0.5, 0, -0.5), 'ribbon'), kit.card(box(0.04, 0.38, -0.2, -0.44), 'edge', 0.05, 0.02), kit.card(box(0.04, 0.38, 0.2, -0.44), 'edge', 0.05, 0.02));
  crane.add(rope, load);
  moves.push((_local, time) => {
    const drop = 1.05 + Math.sin(time * 0.8) * 0.55;
    rope.scale.y = drop;
    load.position.set(2.2, 3.1 - drop, 0.16);
  });
  const boxes = up(-1.9, -0.8);
  ([[-0.9, 0, 'accent'], [0.1, 0, 'one'], [1.1, 0, 'two'], [-0.4, 0.55, 'two'], [0.6, 0.55, 'accent']] as const).forEach(([at, y, tone]) => {
    boxes.add(kit.card(box(0.94, 0.5, at, y), tone));
    for (const rib of [-0.24, 0, 0.24]) boxes.add(kit.card(box(0.035, 0.36, at + rib, y + 0.07), 'edge', 0.05, 0.015));
  });
  const shelves = up(2.3, -1.6, kit.card(box(2.5, 2.3), 'soft'));
  for (const [row, y] of [0.12, 0.85, 1.58].entries()) {
    shelves.add(kit.card(box(2.5, 0.08, 0, y - 0.08), 'ink', 0.05));
    for (const [i, at] of [-0.8, 0, 0.8].entries()) if ((row + i) % 4 !== 3) shelves.add(kit.card(box(0.55, 0.38 + ((i + row) % 2) * 0.14, at, y), (i + row) % 2 ? 'accent' : 'line', 0.09), kit.card(box(0.22, 0.09, at, y + 0.14), 'edge', 0.14, 0.015));
  }
  const way: Point[] = [[-4, 1.5], [-2.2, 1.9], [-0.4, 1.55], [1.4, 1.95], [2.6, 1.7], [4, 1.85]];
  const road = kit.card(strip(way.map(([x, z]): Point => [x, -z]), 0.3), 'ribbon', 0, 0.012);
  road.rotation.x = -Math.PI / 2;
  down(road);
  const truck = up(0, 1.45, kit.card(box(1.15, 0.65, -0.25, 0.2), 'accent'), kit.card([[0.38, 0.2], [0.92, 0.2], [0.92, 0.45], [0.74, 0.7], [0.38, 0.7]], 'deep'), kit.card(box(0.2, 0.2, 0.55, 0.45), 'edge', 0.05, 0.02));
  for (const at of [-0.6, 0.08, 0.68]) truck.add(kit.card(disc(0.17, at, 0.18), 'ink', 0.08), kit.card(disc(0.06, at, 0.18), 'edge', 0.13, 0.015));
  moves.push((local, time) => { truck.position.x = -2.4 + 4.2 * clamp(0.45 + local * 0.9 + Math.sin(time * 0.35) * 0.18); });
}

/** Cards that travel on a string of ribbon from one board to the next, over small pulleys. */
function boards({ kit, up, moves }: Build, names: [words: string, icon: string][], tall = 2.2): void {
  const post = up(0, -1.3);
  const wheels = [-2.8, 0, 2.8].map((at, i) => {
    post.add(kit.card(box(0.14, tall + 0.55, at), 'deep'), kit.card(box(2, 1.45, at, 0.35), i === 1 ? 'soft' : 'line', 0.05));
    for (let row = 0; row < 3 - i; row++) post.add(kit.card(box(1.4, 0.24, at, 0.55 + row * 0.34), row % 2 ? 'accent' : 'edge', 0.1));
    const sign = moment(kit, names[i]![0], names[i]![1], 1.7, i === 1);
    sign.position.set(at, 1.82, 0.2);
    post.add(sign);
    const wheel = group(kit.card(disc(0.2, 0, 0), 'accent'), kit.card(box(0.3, 0.05, 0, -0.025), 'edge', 0.05, 0.015), kit.card(box(0.05, 0.3, 0, -0.15), 'edge', 0.05, 0.015));
    wheel.position.set(at, tall + 0.6, 0.12);
    post.add(wheel);
    return wheel;
  });
  post.add(kit.card(box(5.6, 0.06, 0, tall + 0.79), 'ribbon', 0.06));
  const cards = [0, 1, 2, 3].map((i) => {
    const card = group(kit.card(box(0.03, 0.22, 0, -0.22), 'ink'), kit.card(box(0.5, 0.36, 0, -0.56), i % 2 ? 'accent' : 'edge'), kit.card(box(0.3, 0.05, 0, -0.34), i % 2 ? 'edge' : 'line', 0.05, 0.015));
    post.add(card);
    return card;
  });
  moves.push((local, time) => {
    const gone = local * 1.6 + time * 0.09;
    cards.forEach((card, i) => {
      const at = (((gone + i / cards.length) % 1) + 1) % 1;
      card.position.set(-2.55 + at * 5.1, tall + 0.79, 0.24);
      card.scale.setScalar(Math.max(0.001, Math.min(1, Math.min(at, 1 - at) * 12)));
    });
    for (const wheel of wheels) wheel.rotation.z = -gone * 9;
  });
}

/** A customer at a counter, with what was bought, owed and awaited beside. */
function counter({ kit, up, moves }: Build): void {
  const back = up(0, -1.5, kit.card(box(5.4, 0.12), 'deep'));
  const notes = [['receipt', 'Ordered', -1.8], ['invoice', 'Owed', 0], ['headphones', 'Waiting', 1.8]] as const;
  const tags = notes.map(([icon, words, at]) => {
    back.add(kit.card(box(0.1, 1.6, at), 'deep'));
    const sign = moment(kit, words, icon, 1.6);
    sign.position.set(at, 1.55, 0.1);
    back.add(sign);
    return sign;
  });
  up(-1.2, -0.3, person(kit, 0, 0, 2, 'accent'));
  up(1.2, -0.3, person(kit, 0, 0, 2, 'one'));
  up(0, 0.5, kit.card(box(3.4, 0.65), 'soft'), kit.card(box(3.6, 0.1, 0, 0.65), 'ink'), kit.card(box(2.6, 0.08, 0, 0.3), 'ribbon', 0.05, 0.02));
  moves.push((_local, time) => tags.forEach((one, i) => { one.position.y = 1.55 + Math.sin(time * 1.2 + i * 2) * 0.05; }));
}

/** A blank page of squared paper on which a table, a chart and a form snap into place. */
function screen({ kit, up, moves }: Build): void {
  const page = up(0, -1.3, kit.card(box(6, 3.2), 'edge'));
  for (let x = -2.7; x <= 2.7; x += 0.45) page.add(kit.card(box(0.015, 3.1, x, 0.05), 'soft', 0.046, 0.004));
  for (let y = 0.35; y < 3.1; y += 0.45) page.add(kit.card(box(5.9, 0.015, 0, y), 'soft', 0.046, 0.004));
  page.add(kit.card(strip([[-3, 0.06], [-3, 3.2], [3, 3.2], [3, 0.06], [-3, 0.06]], 0.13), 'ribbon', 0.07));
  const widget = (width: number, height: number) => group(kit.card(box(width, height), 'paper'), kit.card(box(width, 0.16, 0, height - 0.16), 'accent', 0.05, 0.02));
  const table = widget(2.5, 1.5), chart = widget(2.5, 1.5), form = widget(5.3, 0.9);
  for (let i = 0; i < 4; i++) table.add(kit.card(box(1.2, 0.09, -0.45, 0.2 + i * 0.27), 'line', 0.05, 0.02), kit.card(box(0.6, 0.09, 0.75, 0.2 + i * 0.27), 'soft', 0.05, 0.02));
  const bars: Tone[] = ['accent', 'one', 'two', 'accent', 'one'];
  [0.4, 0.65, 0.55, 0.9, 1.05].forEach((high, i) => chart.add(kit.card(box(0.26, high, -0.84 + i * 0.42, 0.12), bars[i]!, 0.05, 0.03)));
  form.add(kit.card(box(1.7, 0.3, -1.6, 0.22), 'soft', 0.05, 0.02), kit.card(box(1.7, 0.3, 0.25, 0.22), 'soft', 0.05, 0.02), kit.card(box(0.9, 0.3, 1.85, 0.22), 'deep', 0.05, 0.02));
  const places: [Group, x: number, y: number, fromX: number, fromY: number][] = [[table, -1.4, 1.4, -2.6, 3.4], [chart, 1.4, 1.4, 2.8, 3.1], [form, 0, 0.3, 0.6, 4]];
  for (const [one] of places) page.add(one);
  const cursor = group(kit.card([[0, 0], [0, -0.55], [0.13, -0.42], [0.24, -0.66], [0.35, -0.61], [0.24, -0.38], [0.42, -0.36]], 'ink'));
  page.add(cursor);
  moves.push((local, time) => {
    places.forEach(([one, x, y, fromX, fromY], i) => {
      const way = ease((local + 0.34 - i * 0.11) / 0.14);
      one.position.set(fromX + (x - fromX) * way, fromY + (y - fromY) * way, 0.2 + (1 - way) * 0.4);
      one.rotation.z = (1 - way) * (i % 2 ? -0.3 : 0.3);
      one.scale.setScalar(Math.max(0.001, ease((local + 0.4 - i * 0.11) / 0.08)));
    });
    cursor.position.set(1.9 + Math.sin(time * 0.7) * 0.5, 1.1 + Math.cos(time * 0.9) * 0.35, 0.75);
  });
}

/** A pipeline: each step done is marked, along a ribbon. */
function pipeline({ kit, up, moves }: Build): void {
  const wall = up(0, -1.3, kit.card(box(6.4, 0.14, 0, 1.55), 'ribbon'));
  const lamps = [-2.6, -1.3, 0, 1.3, 2.6].map((at) => {
    wall.add(kit.card(box(0.12, 1.6, at), 'deep'), kit.card(disc(0.45, at, 1.62, 6), 'soft', 0.07));
    const done = group(kit.card(disc(0.3, 0, 0, 6), 'accent'), kit.card(strip([[-0.13, 0.01], [-0.03, -0.1], [0.15, 0.11]], 0.06), 'edge', 0.05, 0.02));
    done.position.set(at, 1.62, 0.13);
    wall.add(done);
    return done;
  });
  ([['Build', 'code'], ['Check', 'approval'], ['Go live', 'deploy']] as const).forEach(([words, icon], i) => {
    const sign = moment(kit, words, icon, 1.55, i === 2);
    sign.position.set((i - 1) * 1.9, 0, 0);
    up(0, 0.6, sign);
  });
  moves.push((local, time) => lamps.forEach((done, i) => { done.scale.setScalar(Math.max(0.001, ease((local + 0.3 - i * 0.07) / 0.1)) * (1 + Math.max(0, Math.sin(time * 2 - i)) * 0.06)); }));
}

const tagged = (b: Build, x: number, z: number, words: string, icon: string, width = 2) => { b.up(x, z, moment(b.kit, words, icon, width, true)); };
/** The people who pass the work on. */
const passers = ({ kit, up }: Build) => { for (const [at, tone] of [[-2.6, 'one'], [0.2, 'accent'], [2.7, 'two']] as const) up(at, 0.4, person(kit, 0, 0, 1.35, tone)); };

const SCENES: Record<SceneName, (b: Build) => void> = {
  finance(b) { skyline(b, -2.2); slots(b, 2.3); balance(b, 1.2, 0.6, 0.9); tagged(b, -1.9, 1.5, 'Recorded once', 'approval', 2.2); },
  accounting(b) { skyline(b, -2.2); balance(b, 1.6, -0.6, 1.45); tagged(b, 1.6, 1.2, 'In balance', 'ledger'); },
  payroll(b) { pay(b, 0.2); tagged(b, 0, 1.3, 'One payslip', 'payslip'); },
  hrms(b) { office(b, 0); tagged(b, 2.2, 0.8, 'One record', 'people'); },
  people(b) { office(b, -0.3); tagged(b, 2.3, 0.9, 'One payslip', 'payslip'); },
  'supply-chain'(b) { harbour(b); tagged(b, 2.5, 0.2, 'Planned', 'forklift', 1.6); },
  crm: counter,
  projects(b) { boards(b, [['Next', 'story'], ['Doing', 'kanban'], ['Done', 'approval']]); },
  devops: pipeline,
  flow(b) { boards(b, [['Request', 'headphones'], ['Task', 'kanban'], ['Release', 'deploy']]); passers(b); },
  maya(b) { screen(b); tagged(b, -2.1, 0.9, 'Your page', 'drag'); },
};

export function createScene(kit: Kit, name: SceneName): Scene {
  const all = new Group(), flat = new Group(), parts: Part[] = [], moves: Build['moves'] = [];
  all.add(flat);
  SCENES[name]({
    kit, moves,
    up(x, z, ...children) {
      const hinge = new Group(), stand = group(...children);
      hinge.position.set(x, 0, z);
      // What stands further back rises first.
      parts.push({ hinge, x, lag: clamp((z + 2) / 4) * 0.07 });
      hinge.add(stand);
      all.add(hinge);
      return stand;
    },
    down(...children) { flat.add(...children); },
  });
  return { group: all, parts, flat, move: (local, time) => { for (const one of moves) one(local, time); } };
}
