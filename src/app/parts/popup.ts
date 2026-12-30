// The pop-up book in three dimensions. The home page tells its story with it, and the page of each part of the ERP
// opens one spread of it. Loaded only in the browser, and only when there is something to draw on.
//
// "at" is where the visitor is in the story, from 0 to 1, over eight chapters: the closed book, turns of its pages,
// and at the end the covers meet behind and the book stands as a star with every scene around one spine.

import {
  BoxGeometry, CanvasTexture, DirectionalLight, Group, HemisphereLight, Mesh, MeshLambertMaterial, PCFShadowMap,
  PerspectiveCamera, PlaneGeometry, Scene, ShadowMaterial, SRGBColorSpace, WebGLRenderer,
} from 'three';

import { moment } from './moments.ts';
import { box, createKit, disc, drawn, strip } from './paper.ts';
import type { Colors, Kit, Point, Tone } from './paper.ts';
import { createScene } from './scenes.ts';
import type { Scene as PopUp, SceneName } from './scenes.ts';

export type { Colors } from './paper.ts';
export type { SceneName } from './scenes.ts';

/** Where the picture goes in the window: its middle and the room it has, all as parts of the width or height. */
export interface Room { u: number; v: number; wide: number; high: number }
export interface Picture {
  /** Draws one picture. time is in seconds, for what moves by itself. */
  draw(at: number, time: number): void;
  resize(width: number, height: number, ratio: number, room: Room): void;
  paint(colors: Colors): void;
  dispose(): void;
  /** How many triangles the last picture had. */
  triangles(): number;
}

const CHAPTERS = 7;
/** A page: from the fold to its edge, and from the back to the front. */
const W = 4.1, D = 5.6, SHEET = 0.07, COVER = 0.14;
const FOV = 30;
const clamp = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (from: number, to: number, value: number) => { const x = clamp((value - from) / (to - from)); return x * x * (3 - 2 * x); };
const mix = (a: number, b: number, part: number) => a + (b - a) * part;
/** A value that follows the chapters: one number for each, on one smooth curve through them. */
function along(stops: number[], chapter: number): number {
  const i = Math.min(stops.length - 2, Math.floor(chapter)), x = chapter - i;
  const a = stops[Math.max(0, i - 1)]!, b = stops[i]!, c = stops[i + 1]!, d = stops[Math.min(stops.length - 1, i + 2)]!;
  return b + 0.5 * x * (c - a + x * (2 * a - 5 * b + 4 * c - d + x * (3 * (b - c) + d - a)));
}

/** The window, the light and the table that the book and a single spread share. */
function stage(canvas: HTMLCanvasElement, calm: boolean) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene(), camera = new PerspectiveCamera(FOV, 1, 0.5, 400), kit = createKit();
  // Light from the upper left, and soft light from all around.
  scene.add(new HemisphereLight(0xffffff, 0x8a8078, 1.9));
  const sun = new DirectionalLight(0xfff6ec, 1.4);
  sun.position.set(-7, 14, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(calm ? 1024 : 2048);
  sun.shadow.radius = 4;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 });
  scene.add(sun);
  const table = new Mesh(kit.keep(new PlaneGeometry(60, 60)), kit.keep(new ShadowMaterial({ opacity: 0.2 })));
  table.rotation.x = -Math.PI / 2;
  table.position.y = -0.02;
  table.receiveShadow = true;
  scene.add(table);

  let room: Room = { u: 0.5, v: 0.5, wide: 1, high: 1 }, aspect = 1;
  return {
    renderer, scene, camera, kit,
    resize(width: number, height: number, ratio: number, next: Room) {
      room = next;
      aspect = width / height;
      renderer.setPixelRatio(ratio);
      renderer.setSize(width, height, false);
      camera.aspect = aspect;
      // The middle of the picture moves to where the room is.
      camera.setViewOffset(width, height, (0.5 - room.u) * width, (0.5 - room.v) * height, width, height);
      camera.updateProjectionMatrix();
    },
    /** Looks at (x, y, z) from an angle, far enough that "width" by "height" fits into the room. */
    look(x: number, y: number, z: number, turn: number, lift: number, width: number, height: number) {
      const half = Math.tan((FOV * Math.PI) / 360);
      const away = Math.max(width / (2 * half * aspect * room.wide), height / (2 * half * room.high));
      camera.position.set(x + Math.sin(turn) * Math.cos(lift) * away, y + Math.sin(lift) * away, z + Math.cos(turn) * Math.cos(lift) * away);
      camera.lookAt(x, y, z);
    },
    dispose() {
      sun.shadow.dispose();
      kit.dispose();
      renderer.dispose();
    },
  };
}

/** Stands a scene up. up(lag) is how far a part has risen, from 0 (flat on the page) to 1. */
function stand(scene: PopUp, up: (lag: number) => number, y: (x: number) => number): void {
  let most = 0;
  for (const { hinge, x, lag } of scene.parts) {
    const part = up(lag);
    most = Math.max(most, part);
    hinge.visible = part > 0.002;
    hinge.position.y = y(x);
    hinge.rotation.x = (part - 1) * (Math.PI / 2);
  }
  scene.group.visible = most > 0.002;
  scene.flat.visible = most > 0.3;
  scene.flat.position.y = Math.max(y(-1), y(1)) + 0.002;
  scene.flat.scale.x = Math.max(0.001, smooth(0.3, 1, most));
}

/** A board of the book: from the fold to its edge in x, lying in x and z. */
function board(kit: Kit, width: number, deep: number, thick: number, tone: Tone): Mesh {
  const mesh = new Mesh(kit.keep(new BoxGeometry(width, thick, deep).translate(width / 2, 0, 0)), [kit.look('edge'), kit.look('edge'), kit.look(tone), kit.look(tone), kit.look('edge'), kit.look('edge')]);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

/** The mark of GEETH IO pressed into the cover, with its name. */
function mark(kit: Kit): Mesh {
  const paper = document.createElement('canvas');
  paper.width = 512;
  paper.height = 700;
  const texture = new CanvasTexture(paper);
  texture.colorSpace = SRGBColorSpace;
  drawn(kit, texture, (colors) => {
    const pen = paper.getContext('2d')!;
    pen.clearRect(0, 0, 512, 700);
    const letter = new Path2D('M46 23.5L32 15.5L17.5 23.8V40.2L32 48.5L46 40.5V32H33');
    // Pressed: a shade above and left, a shine below and right.
    for (const [dx, dy, color] of [[-4, -4, 'rgba(0,0,0,.45)'], [4, 4, 'rgba(255,255,255,.35)'], [0, 0, colors.onAccent]] as const) {
      pen.save();
      pen.translate(256 - 32 * 7 + dx, 290 - 32 * 7 + dy);
      pen.scale(7, 7);
      pen.strokeStyle = color;
      pen.lineWidth = 5.5;
      pen.stroke(letter);
      pen.restore();
      pen.fillStyle = color;
      pen.font = `700 62px ${colors.font}`;
      pen.textAlign = 'center';
      pen.fillText('GEETH IO', 256 + dx, 560 + dy);
      pen.strokeStyle = color;
      pen.lineWidth = 3;
      pen.strokeRect(34 + dx, 34 + dy, 444, 632);
    }
  });
  const mesh = new Mesh(kit.keep(new PlaneGeometry(W * 0.86, W * 0.86 * (700 / 512))), kit.keep(new MeshLambertMaterial({ map: texture, transparent: true })));
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set((W + 0.16) / 2, COVER / 2 + 0.003, 0);
  return mesh;
}

/** Lines of writing printed on a page. */
function printed(kit: Kit, side: 1 | -1): Group {
  const page = new Group();
  for (let i = 0; i < 9; i++) {
    const line = kit.card(box(i % 4 === 3 ? 1.6 : 2.7, 0.045), 'soft', 0, 0.002);
    line.rotation.x = -Math.PI / 2;
    line.position.set(side * (W / 2 + (i % 4 === 3 ? -0.55 : 0)), 0, -1.9 + i * 0.48);
    page.add(line);
  }
  return page;
}

interface Loose { group: Group; from: [x: number, z: number, turn: number]; to: number; order: number }

/** Loose sheets, sticky notes and little notebooks around the book. */
function papers(kit: Kit): Loose[] {
  const sheet = (tone: Tone, width: number, deep: number, thick = 0.02) => {
    const one = kit.card(box(width, deep, 0, -deep / 2), tone, 0, thick);
    one.rotation.x = -Math.PI / 2;
    return one;
  };
  const make = (kind: 'sheet' | 'note' | 'book', tag?: [string, string]) => {
    const one = new Group();
    if (kind === 'sheet') {
      one.add(sheet('edge', 1.25, 1.6));
      for (let i = 0; i < 4; i++) { const line = sheet('line', 0.85, 0.07, 0.004); line.position.set(0, 0.022, -0.15 + i * 0.22); one.add(line); }
    } else if (kind === 'note') {
      one.add(sheet('ribbon', 0.75, 0.75, 0.03));
    } else {
      const spine = sheet('deep', 0.14, 1.45, 0.18);
      spine.position.x = -0.5;
      one.add(sheet('one', 1.1, 1.45, 0.16), spine);
    }
    if (tag) {
      const label = moment(kit, tag[0], tag[1], 1.45);
      label.rotation.x = -Math.PI / 2;
      label.position.set(0, kind === 'book' ? 0.19 : 0.04, kind === 'sheet' ? -0.3 : 0.25);
      one.add(label);
    }
    return one;
  };
  // Beside the pages and in front of them, so that nothing lies under anything.
  const places: [kind: 'sheet' | 'note' | 'book', x: number, z: number, turn: number, tag?: [string, string]][] = [
    ['book', -4.9, -1.2, 0.35, ['Books', 'ledger']], ['sheet', -4.8, 1.2, -0.25], ['note', -3.7, 3.5, 0.4], ['sheet', -2, 3.7, 0.2, ['Holidays', 'timesheet']],
    ['note', -0.2, 3.5, -0.3], ['sheet', 1.8, 3.8, -0.15, ['Customers', 'handshake']], ['note', 3.7, 3.4, 0.25], ['sheet', 5, 1.3, 0.3],
    ['book', 5.1, -1.1, -0.3, ['Stock', 'pallet']], ['note', 4.9, -2.9, -0.5], ['note', -4.9, -2.9, 0.6],
  ];
  return places.map(([kind, x, z, turn, tag], i) => ({ group: make(kind, tag), from: [x, z, turn], to: (i % 2 ? 1 : -1) * (0.6 + (i % 3) * 0.5), order: (i * 7) % 11 }));
}

/** The book of the home page. */
export function createBook(canvas: HTMLCanvasElement, colors: Colors, calm: boolean): Picture {
  const view = stage(canvas, calm), { kit, scene, camera, renderer } = view;

  // The book: the front cover, five leaves and the back cover, each turning about the fold.
  const book = new Group(), leaves: Group[] = [];
  for (let k = 0; k <= 6; k++) {
    const cover = k === 0 || k === 6, leaf = new Group();
    leaf.add(board(kit, W + (cover ? 0.16 : 0), D + (cover ? 0.3 : 0), cover ? COVER : SHEET, cover ? 'accent' : 'paper'));
    if (cover) {
      // The inside of a cover is lined with paper.
      const lining = board(kit, W - 0.04, D, 0.008, 'paper');
      lining.position.y = (k === 0 ? -1 : 1) * (COVER / 2 + 0.004);
      leaf.add(lining);
    }
    if (k === 0) leaf.add(mark(kit));
    leaves.push(leaf);
    book.add(leaf);
  }
  const spine = new Mesh(kit.keep(new BoxGeometry(0.22, 1, D + 0.3)), kit.look('deep'));
  spine.castShadow = true;
  book.add(spine);
  // What is printed on the pages that show. The first spread has only writing: nothing has stood up yet.
  const writing = [printed(kit, -1), printed(kit, 1)];
  book.add(...writing);
  // The ribbon of the bookmark hangs out of the front.
  const ribbon = new Group();
  const run = (long: number, y: number, z: number, tilt: number) => {
    const one = new Mesh(kit.keep(new BoxGeometry(0.3, 0.025, long).translate(0, 0, long / 2)), kit.look('ribbon'));
    one.position.set(0, y, z);
    one.rotation.x = tilt;
    one.castShadow = true;
    ribbon.add(one);
    return one;
  };
  const inside = run(D + 0.15, 0, -D / 2, 0), hang = run(0.8, 0, D / 2 + 0.15, 0.55);
  run(0.9, 0.02, D / 2 + 0.83, 0.02);
  const tail = kit.card([[-0.15, 0], [0, 0.22], [0.15, 0], [0.15, 0.45], [-0.15, 0.45]], 'ribbon', 0, 0.025);
  tail.rotation.x = Math.PI / 2;
  tail.position.set(0, 0.045, D / 2 + 1.72);
  ribbon.add(tail);
  book.add(ribbon);
  scene.add(book);

  const loose = papers(kit);
  for (const one of loose) scene.add(one.group);

  // The scenes of the spreads 2 to 6. The first spread holds the loose papers, which are drawn into it.
  const names: SceneName[] = ['finance', 'people', 'supply-chain', 'flow', 'maya'];
  const spreads = names.map((name) => createScene(kit, name));
  for (const one of spreads) scene.add(one.group);

  // The star: the same boards standing, with a floor and a small copy of each scene between two of them.
  const star = new Group(), R = W, H = 1.15, wedge = (Math.PI * 2) / 5;
  const walls = Array.from({ length: 6 }, (_, k) => {
    const cover = k === 0 || k === 5;
    const wall = new Group(), leaf = board(kit, R, H, cover ? COVER : SHEET, cover ? 'accent' : 'paper');
    leaf.rotation.x = Math.PI / 2;
    leaf.position.y = H / 2;
    const band = new Mesh(kit.keep(new BoxGeometry(R, 0.12, (cover ? COVER : SHEET) + 0.02).translate(R / 2, 0, 0)), kit.look('ribbon'));
    band.position.y = H + 0.02;
    wall.add(leaf, band);
    star.add(wall);
    return wall;
  });
  const floor: Point[] = [[0, 0], ...Array.from({ length: 9 }, (_, i): Point => [Math.cos((i / 8 - 0.5) * wedge) * R, Math.sin((i / 8 - 0.5) * wedge) * R])];
  const around = names.map((name, i) => {
    // A slice of the star faces outward along its own +z.
    const slice = new Group(), ground = kit.card(floor, i % 2 ? 'paper' : 'edge', 0, 0.04);
    ground.rotation.x = -Math.PI / 2;
    ground.rotation.z = -Math.PI / 2;
    const small = createScene(kit, name);
    small.group.scale.setScalar(0.39);
    small.group.position.z = 2.7;
    slice.add(ground, small.group);
    star.add(slice);
    return { slice, ground, small };
  });
  star.add(kit.card(box(0.2, H + 0.6), 'ribbon', -0.1, 0.2), kit.card(disc(0.2, 0, H + 0.6), 'ribbon', -0.02, 0.04));
  scene.add(star);

  let time = 0, wide = true;
  const lay = (chapter: number) => {
    const end = clamp(chapter - 6);
    // The end: the leaves close upright, the book turns to stand on its foot, and fans open into a star.
    const close = smooth(0.12, 0.32, end), turn = smooth(0.3, 0.5, end), fan = smooth(0.52, 0.8, end);
    const standing = end >= 0.5;
    leaves.forEach((leaf, k) => {
      const over = k === 6 ? 0 : smooth(0.24, 0.74, chapter - k);
      const atRight = k === 6 ? COVER / 2 : COVER + (5 - k) * SHEET + (k === 0 ? COVER / 2 : SHEET / 2);
      const atLeft = k === 0 ? COVER / 2 : COVER + (k - 1) * SHEET + SHEET / 2;
      const angle = over * Math.PI;
      leaf.rotation.z = mix(angle, Math.PI / 2, close);
      leaf.position.set((k - 3) * 0.085 * close, mix(mix(atRight, atLeft, over), 0, close), 0);
    });
    book.rotation.x = -turn * (Math.PI / 2);
    book.position.y = turn * (H / 2);
    book.scale.z = mix(1, H / D, turn);
    book.visible = !standing;
    const opened = smooth(0.24, 0.74, chapter), turned = COVER + SHEET * clamp(chapter - 1) * 5;
    spine.scale.y = mix(COVER * 2 + SHEET * 5, COVER * 0.6, opened);
    spine.position.set(mix(-0.1, 0, opened), spine.scale.y / 2, 0);
    spine.visible = close < 0.01;
    // The ribbon lies in the middle of the open book, along the fold.
    inside.position.y = mix(COVER + SHEET * 2.5, turned + 0.01, opened);
    hang.position.y = inside.position.y;
    hang.rotation.x = Math.atan2(inside.position.y - 0.02, 0.7);
    ribbon.visible = close < 0.01;

    const leftTop = chapter < 1 ? COVER : COVER + (Math.round(chapter) - 1) * SHEET;
    const rightTop = chapter < 1 ? COVER + 5 * SHEET : COVER + (6 - Math.round(chapter)) * SHEET;
    writing[0]!.visible = chapter > 0.74 && chapter < 1.5;
    writing[1]!.visible = chapter > 0.6 && chapter < 1.5;
    writing[0]!.position.y = leftTop + 0.004;
    writing[1]!.position.y = rightTop + 0.004;

    // A spread's parts rise when the leaf before it has all but landed, and fold before the next leaf moves.
    spreads.forEach((one, i) => {
      const own = i + 2;
      stand(one, (lag) => smooth(0.74 + lag, 0.93 + lag, chapter - own + 1) * (1 - smooth(0.02 + (0.07 - lag), 0.2 + (0.07 - lag), chapter - own)), (x) => (x < -0.3 ? leftTop : x > 0.3 ? rightTop : Math.max(leftTop, rightTop)) + 0.004);
      if (one.group.visible) one.move(chapter - own, time);
    });

    loose.forEach((one) => {
      // Drawn into the book one after another, as soon as it lies open.
      const way = smooth(1.02 + one.order * 0.012, 1.14 + one.order * 0.012, chapter);
      const [x, z, angle] = one.from, near = wide ? 1 : 0.86;
      one.group.position.set(mix(x * near, one.to, way), mix(0.02 + one.order * 0.002, rightTop + 0.1, way) + Math.sin(way * Math.PI) * 1.6 + Math.sin(time * 0.9 + one.order) * 0.015, mix(z, 0, way));
      one.group.rotation.set(Math.sin(way * Math.PI) * 0.5, angle + way * 2.4, 0);
      const come = smooth(0.45 + one.order * 0.02, 0.65 + one.order * 0.02, chapter);
      one.group.scale.setScalar(Math.max(0.001, come * (1 - smooth(0.6, 1, way))));
      one.group.visible = come > 0 && way < 0.99;
    });

    star.visible = standing;
    if (standing) {
      // The boards fan out from the back until the two covers meet again.
      walls.forEach((wall, k) => { wall.rotation.y = Math.PI / 2 + k * wedge * fan; });
      around.forEach(({ slice, ground, small }, i) => {
        slice.rotation.y = Math.PI + (i + 0.5) * wedge * fan;
        slice.visible = fan > 0.6;
        ground.scale.setScalar(Math.max(0.001, smooth(0.6, 1, fan)));
        stand(small, (lag) => smooth(0.74 + lag, 0.92 + lag, end), () => 0.05);
        if (small.group.visible) small.move(0.1, time);
      });
      star.rotation.y = smooth(0.55, 1, end) * 1.1 + (end > 0.9 ? Math.sin(time * 0.18) * 0.5 : 0);
    }
  };

  const picture: Picture = {
    draw(at, seconds) {
      time = seconds;
      const chapter = clamp(at) * CHAPTERS;
      lay(chapter);
      // High above the closed book, low and close inside a scene, and round the star at the end.
      const end = smooth(6.15, 6.75, chapter), open = smooth(0.2, 0.8, chapter);
      const lift = along([0.95, 0.82, 0.44, 0.42, 0.46, 0.4, 0.38, 0.74], chapter);
      const turn = along([-0.3, 0, -0.14, 0.12, -0.12, 0.1, -0.06, 0], chapter) + Math.sin(time * 0.15) * 0.02;
      const x = mix(W / 2, 0, open);
      const y = mix(0.3, along([0, 0.2, 1.1, 1.2, 1.1, 1.1, 1.2, 1.1], chapter), open);
      const across = mix(along([5.8, 12.6, 9.6, 9.6, 9.8, 9.6, 9.4, 9.4], chapter), 9, end);
      const tall = along([7.2, 7.4, 5.2, 5.4, 5.4, 5.2, 5.2, 6.2], chapter);
      view.look(x, y, mix(0.3, 0, open), turn, lift, across, tall);
      renderer.render(scene, camera);
    },
    resize(width, height, ratio, room) {
      wide = width > 900;
      view.resize(width, height, ratio, room);
    },
    paint: (next) => kit.paint(next),
    triangles: () => renderer.info.render.triangles,
    dispose: () => view.dispose(),
  };
  picture.paint(colors);
  return picture;
}

/** One spread of the book, for the page of a part of the ERP. "at" is how far it has opened, from 0 to 1. */
export function createSpread(canvas: HTMLCanvasElement, name: SceneName, colors: Colors, calm: boolean): Picture {
  const view = stage(canvas, calm), { kit, scene, camera, renderer } = view;
  const cover = new Group();
  for (const side of [1, -1] as const) {
    const back = board(kit, W + 0.14, D + 0.26, COVER, 'accent'), page = board(kit, W, D, 0.14, 'paper');
    for (const one of [back, page]) one.scale.x = side;
    back.position.y = COVER / 2;
    page.position.y = COVER + 0.07;
    cover.add(back, page);
  }
  const ribbon = kit.card(strip([[0, -D / 2], [0, D / 2 + 0.7]], 0.28), 'ribbon', 0, 0.012);
  ribbon.rotation.x = Math.PI / 2;
  ribbon.position.y = COVER + 0.16;
  cover.add(ribbon);
  scene.add(cover);
  const one = createScene(kit, name);
  scene.add(one.group);
  const picture: Picture = {
    draw(at, time) {
      stand(one, (lag) => smooth(lag * 3, 0.75 + lag * 3, at), () => COVER + 0.145);
      one.move(-0.4 + at * 0.45, time);
      view.look(0, 1.25, 0, -0.08 + Math.sin(time * 0.2) * 0.04, 0.46, 9.8, 5.2);
      renderer.render(scene, camera);
    },
    resize: (width, height, ratio, room) => view.resize(width, height, ratio, room),
    paint: (next) => kit.paint(next),
    triangles: () => renderer.info.render.triangles,
    dispose: () => view.dispose(),
  };
  picture.paint(colors);
  return picture;
}
