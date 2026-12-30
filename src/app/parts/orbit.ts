// The 3D picture of the opening: from a city of scattered systems to one craft in orbit. The parts of the ERP lift off
// from the city, dock to one core, climb with it, and circle around it at the end. Loaded only in the browser, and only
// when there is something to draw on. "at" is where the visitor is in the story: 0 is the ground, 1 is orbit.

import {
  ACESFilmicToneMapping, AdditiveBlending, BackSide, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color, DirectionalLight,
  ExtrudeGeometry, FogExp2, Group, HemisphereLight, InstancedMesh, LatheGeometry, LineBasicMaterial, LineLoop, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  Object3D, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Points, PointsMaterial, Scene, ShaderMaterial, Shape, SphereGeometry, Sprite, SpriteMaterial,
  SRGBColorSpace, TorusGeometry, Vector2, Vector3, WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { iconParts } from '@geeth.io/icons';

export interface Colors { night: string; accent: string; second: string; light: string }
export interface Orbit {
  /** Draws one picture. time is in seconds, for what moves by itself. */
  draw(at: number, time: number): void;
  resize(width: number, height: number, ratio: number): void;
  paint(colors: Colors): void;
  dispose(): void;
}

const CHAPTERS = 7;
const PLANET = 400;
const HIGH = 140;
const clamp = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (from: number, to: number, value: number) => { const x = clamp((value - from) / (to - from)); return x * x * (3 - 2 * x); };
const mix = (a: number, b: number, part: number) => a + (b - a) * part;
/** A value that follows the chapters: one number for each, eased in between. */
const along = (stops: number[], chapter: number) => { const i = Math.min(stops.length - 2, Math.floor(chapter)); return mix(stops[i]!, stops[i + 1]!, smooth(0, 1, chapter - i)); };
/** The same numbers on every visit. */
function dice(seed: number) {
  return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
}

/** icons: one for each part, at most eight. shown: which parts each of the eight chapters talks about. */
export function createOrbit(canvas: HTMLCanvasElement, icons: string[], shown: number[][], colors: Colors, calm: boolean): Orbit {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = ACESFilmicToneMapping;
  const scene = new Scene();
  const camera = new PerspectiveCamera(42, 1, 0.5, 4000);
  const fog = new FogExp2(0x000000, 0.012);
  scene.fog = fog;
  const random = dice(7);
  const night = new Color(), accent = new Color(), second = new Color(), light = new Color(), dusk = new Color();
  const waste: { dispose(): void }[] = [renderer];
  const keep = <T extends { dispose(): void }>(one: T): T => { waste.push(one); return one; };

  // A quiet room to mirror in the metal.
  const mirror = new PMREMGenerator(renderer), room = new RoomEnvironment();
  scene.environment = keep(mirror.fromScene(room, 0.04)).texture;
  scene.environmentIntensity = 0.45;
  mirror.dispose();
  room.dispose();

  // Light: a low sun from behind, and the color of the theme from the other side.
  const sky = new HemisphereLight(0xffffff, 0x000000, 0.5);
  const sun = new DirectionalLight(0xfff1e0, 2.6);
  sun.position.set(60, 46, 30);
  const glow = new DirectionalLight(0xffffff, 2.2);
  glow.position.set(-50, 10, -40);
  scene.add(sky, sun, glow);

  // The planet, with the city on top of it. Its colors are worked out in the shader: land, a grid of light, a bright edge.
  const planetLook = keep(new ShaderMaterial({
    uniforms: { night: { value: night }, accent: { value: accent }, warm: { value: second }, fogColor: { value: fog.color }, density: { value: 0 } },
    vertexShader: `
      varying vec3 place; varying vec3 facing; varying vec3 eye; varying float far;
      void main() {
        place = normalize(position); facing = normalize(normalMatrix * normal);
        vec4 seen = modelViewMatrix * vec4(position, 1.0);
        eye = normalize(-seen.xyz); far = -seen.z; gl_Position = projectionMatrix * seen;
      }`,
    fragmentShader: `
      uniform vec3 night; uniform vec3 accent; uniform vec3 warm; uniform vec3 fogColor; uniform float density;
      varying vec3 place; varying vec3 facing; varying vec3 eye; varying float far;
      float hash(vec3 p) { p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float noise(vec3 p) {
        vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
                   mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
      }
      void main() {
        float land = smoothstep(0.46, 0.6, noise(place * 7.0) * 0.65 + noise(place * 19.0) * 0.35);
        float lights = land * smoothstep(0.72, 0.95, noise(place * 90.0)) * smoothstep(0.35, 0.8, noise(place * 26.0));
        vec3 color = mix(night * 0.75, mix(night, accent, 0.16) * 1.25, land);
        color += mix(warm, vec3(1.0, 0.85, 0.65), 0.6) * lights * 0.9;
        float edge = pow(1.0 - max(dot(facing, eye), 0.0), 3.2);
        color += mix(accent, vec3(1.0), 0.25) * edge * 0.85;
        gl_FragColor = vec4(mix(fogColor, color, exp(-density * density * far * far)), 1.0);
        #include <colorspace_fragment>
      }`,
  }));
  const planet = new Mesh(keep(new SphereGeometry(PLANET, 128, 96)), planetLook);
  planet.position.y = -PLANET;
  const airLook = keep(new ShaderMaterial({
    side: BackSide, transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: { accent: { value: accent }, strength: { value: 0 } },
    vertexShader: 'varying vec3 facing; varying vec3 eye; void main() { facing = normalize(normalMatrix * normal); vec4 seen = modelViewMatrix * vec4(position, 1.0); eye = normalize(-seen.xyz); gl_Position = projectionMatrix * seen; }',
    fragmentShader: 'uniform vec3 accent; uniform float strength; varying vec3 facing; varying vec3 eye; void main() { float rim = pow(clamp(dot(facing, -eye) * 2.6, 0.0, 1.0), 2.0); gl_FragColor = vec4(mix(accent, vec3(1.0), 0.3) * rim * strength, 1.0); }',
  }));
  const air = new Mesh(keep(new SphereGeometry(PLANET * 1.045, 96, 64)), airLook);
  air.position.copy(planet.position);
  scene.add(planet, air);

  // The city: every block is a program that knows nothing of its neighbors. They stand askew, and straighten later.
  const count = calm ? 260 : 620;
  const blockLook = keep(new MeshStandardMaterial({ roughness: 0.7, metalness: 0.15 }));
  const city = new InstancedMesh(keep(new BoxGeometry(1, 1, 1)), blockLook, count);
  const blocks = Array.from({ length: count }, () => {
    const turn = random() * Math.PI * 2, away = 8 + 62 * Math.sqrt(random());
    const x = Math.cos(turn) * away, z = Math.sin(turn) * away;
    return { x, z, tidyX: Math.round(x / 3.4) * 3.4, tidyZ: Math.round(z / 3.4) * 3.4, wide: 1 + random() * 1.7, high: 0.4 + 5 * random() ** 3 * clamp((away - 12) / 26) * clamp(1.4 - away / 80), lean: (random() - 0.5) * 0.7, turn: random() * Math.PI, shade: random() };
  });
  const helper = new Object3D();
  let tidied = -1;
  const layCity = (tidy: number) => {
    if (Math.abs(tidy - tidied) < 0.002) return;
    tidied = tidy;
    blocks.forEach((one, i) => {
      const x = mix(one.x, one.tidyX, tidy), z = mix(one.z, one.tidyZ, tidy);
      // The ground bends away with the planet.
      const ground = Math.sqrt(PLANET * PLANET - x * x - z * z) - PLANET;
      helper.position.set(x, ground + one.high / 2 - 0.15, z);
      helper.rotation.set(one.lean * 0.4 * (1 - tidy), one.turn * (1 - tidy), one.lean * 0.5 * (1 - tidy));
      helper.scale.set(one.wide, one.high, one.wide);
      helper.updateMatrix();
      city.setMatrixAt(i, helper.matrix);
    });
    city.instanceMatrix.needsUpdate = true;
  };
  scene.add(city);

  // Stars, and clouds on the way up.
  const sprinkle = (amount: number, place: (at: Vector3) => void) => {
    const spots = new Float32Array(amount * 3), at = new Vector3();
    for (let i = 0; i < amount; i++) { place(at); at.toArray(spots, i * 3); }
    return keep(new BufferGeometry().setAttribute('position', new BufferAttribute(spots, 3)));
  };
  const starLook = keep(new PointsMaterial({ color: 0xffffff, size: 1.7, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false }));
  const stars = new Points(sprinkle(calm ? 900 : 2400, (at) => at.set(random() - 0.5, random() - 0.5, random() - 0.5).normalize().multiplyScalar(1500 + random() * 1200)), starLook);
  scene.add(stars);

  const soft = document.createElement('canvas');
  soft.width = soft.height = 128;
  const brush = soft.getContext('2d')!, fade = brush.createRadialGradient(64, 64, 0, 64, 64, 64);
  fade.addColorStop(0, 'rgba(255,255,255,.55)');
  fade.addColorStop(0.45, 'rgba(255,255,255,.2)');
  fade.addColorStop(1, 'rgba(255,255,255,0)');
  brush.fillStyle = fade;
  brush.fillRect(0, 0, 128, 128);
  const softness = keep(new CanvasTexture(soft));
  const cloudLook = keep(new SpriteMaterial({ map: softness, transparent: true, opacity: 0.3, depthWrite: false }));
  const clouds = new Group();
  for (let i = 0; i < (calm ? 18 : 44); i++) {
    const cloud = new Sprite(cloudLook), turn = random() * Math.PI * 2, away = 14 + random() * 60;
    cloud.position.set(Math.cos(turn) * away, 20 + random() * 36, Math.sin(turn) * away);
    cloud.scale.set(26 + random() * 30, 9 + random() * 8, 1);
    clouds.add(cloud);
  }
  scene.add(clouds);

  // The craft: one core, and a place for each part.
  const craft = new Group();
  const coreLook = keep(new MeshStandardMaterial({ roughness: 0.35, metalness: 0.45 }));
  const bandLook = keep(new MeshStandardMaterial({ roughness: 0.3, metalness: 0.35 }));
  const turned = (outline: [number, number][], look: MeshStandardMaterial) => craft.add(new Mesh(keep(new LatheGeometry(outline.map(([x, y]) => new Vector2(x, y)), 64)), look));
  turned([[1.3, 4.4], [1.1, 5.5], [0.8, 6.6], [0.42, 7.7], [0.1, 8.5], [0, 8.6]], bandLook);
  turned([[1.36, -4.5], [1.5, -3.6], [1.5, 1.8], [1.42, 3.2], [1.3, 4.4]], coreLook);
  turned([[1.45, -6.2], [0.95, -5.3], [0.85, -4.9], [1.36, -4.5]], bandLook);
  const belt = keep(new TorusGeometry(1.52, 0.09, 12, 64).rotateX(Math.PI / 2));
  for (const y of [2.1, -2.1]) {
    const one = new Mesh(belt, bandLook);
    one.position.y = y;
    craft.add(one);
  }
  const flameLook = keep(new SpriteMaterial({ map: softness, transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false }));
  const flame = new Sprite(flameLook);
  craft.add(flame);
  scene.add(craft);

  const picture = (name: string) => {
    const paper = document.createElement('canvas');
    paper.width = paper.height = 128;
    const pen = paper.getContext('2d')!;
    pen.scale(128 / 32, 128 / 32);
    pen.translate(4, 4);
    Object.assign(pen, { strokeStyle: '#fff', lineWidth: 1.7, lineCap: 'round', lineJoin: 'round' });
    for (const [part, path] of iconParts(name)) if (part !== 'tone') pen.stroke(new Path2D(path));
    const texture = keep(new CanvasTexture(paper));
    texture.colorSpace = SRGBColorSpace;
    return texture;
  };
  // Six sides with soft edges.
  const corners = Array.from({ length: 6 }, (_, i) => new Vector2(Math.cos((i * Math.PI) / 3) * 1.16, Math.sin((i * Math.PI) / 3) * 1.16));
  const podShape = keep(new ExtrudeGeometry(new Shape(corners), { depth: 3.2, bevelThickness: 0.14, bevelSize: 0.14, bevelSegments: 4, curveSegments: 1 }).translate(0, 0, -1.6).rotateX(Math.PI / 2).rotateY(Math.PI / 6));
  const collar = keep(new TorusGeometry(0.98, 0.07, 10, 48).rotateX(Math.PI / 2)), plate = keep(new PlaneGeometry(1.5, 1.5));
  const pods = icons.slice(0, 8).map((name, i) => {
    const pod = new Group();
    const look = keep(new MeshStandardMaterial({ roughness: 0.36, metalness: 0.25 }));
    const lamp = keep(new MeshBasicMaterial({ transparent: true }));
    const body = new Mesh(podShape, look);
    pod.add(body);
    for (const y of [1.76, -1.76]) {
      const ring = new Mesh(collar, lamp);
      ring.position.y = y;
      pod.add(ring);
    }
    const sign = keep(new MeshBasicMaterial({ map: picture(name), transparent: true, depthWrite: false }));
    for (const side of [0, 2, 4]) {
      const face = new Mesh(plate, sign);
      const turn = (side * Math.PI) / 3 + Math.PI / 6;
      face.position.set(Math.sin(turn) * 1.17, 0, Math.cos(turn) * 1.17);
      face.rotation.y = turn;
      pod.add(face);
    }
    scene.add(pod);
    const slot = (i % 4) * (Math.PI / 2) + Math.PI / 6, start = i * 2.4 + 0.6;
    return { pod, look, lamp, sign, slot, level: i < 4 ? 2.1 : -2.1, from: new Vector3(Math.cos(start) * (10 + (i % 3) * 4), 1.6, Math.sin(start) * (10 + (i % 3) * 4)), lit: 0 };
  });

  // The path on which the parts circle at the end.
  const ringLook = keep(new LineBasicMaterial({ transparent: true, opacity: 0 }));
  const rings = [9, 13].map((wide) => {
    const spots = Array.from({ length: 128 }, (_, i) => new Vector3(Math.cos((i / 64) * Math.PI) * wide, 0, Math.sin((i / 64) * Math.PI) * wide));
    const ring = new LineLoop(keep(new BufferGeometry().setFromPoints(spots)), ringLook);
    scene.add(ring);
    return ring;
  });

  const target = new Vector3(), looking = new Vector3();
  let wide = true, ready = false;

  const orbit: Orbit = {
    draw(at, time) {
      const chapter = clamp(at) * CHAPTERS;
      const climb = clamp((chapter - 1.35) / (CHAPTERS - 1.35));
      const height = 5.9 + HIGH * climb ** 1.7;
      const flying = smooth(1.2, 1.8, chapter) * (1 - smooth(5.7, 6.5, chapter));
      const free = smooth(5.9, 6.9, chapter);
      const sway = Math.sin(time * 0.7) * 0.25 * smooth(1.5, 3, chapter);

      layCity(smooth(0.25, 1.6, chapter));
      craft.position.set(0, height + sway, 0);
      craft.rotation.y = time * 0.05 + chapter * 0.55;
      craft.rotation.z = Math.sin(time * 0.5) * 0.02 * flying;

      pods.forEach((one, i) => {
        const docked = smooth(0.3 + i * 0.09, 1.0 + i * 0.09, chapter);
        const wanted = shown[Math.round(chapter)]?.includes(i) ? 1 : 0;
        one.lit = ready ? mix(one.lit, wanted, 0.08) : wanted;
        const round = craft.rotation.y + one.slot;
        const spread = 2.95 + one.lit * 1.5 * (1 - free);
        const own = i * (Math.PI / 4) + time * (i % 2 ? 0.1 : 0.14);
        const ring = i % 2 ? 13 : 9;
        target.set(
          mix(Math.sin(round) * spread, Math.cos(own) * ring, free),
          craft.position.y + mix(one.level, Math.sin(own + 0.6) * ring * -0.26, free),
          mix(Math.cos(round) * spread, Math.sin(own) * ring, free),
        );
        one.pod.position.lerpVectors(one.from, target, docked);
        one.pod.position.y += Math.sin(docked * Math.PI) * 9 + (1 - docked) * Math.sin(time * 1.1 + i) * 0.25;
        one.pod.rotation.set((1 - docked) * 0.25, mix(i * 1.3 + time * 0.2, round, docked), (1 - docked) * 0.2);
        one.pod.scale.setScalar(1 + one.lit * 0.16);
        one.look.emissiveIntensity = 0.04 + one.lit * 0.3;
        one.lamp.opacity = 0.35 + one.lit * 0.65;
      });
      rings.forEach((ring) => { ring.position.y = craft.position.y; ring.rotation.set(0.26, 0.3, 0); });
      ringLook.opacity = free * 0.35;

      const burn = flying * (0.85 + Math.sin(time * 31) * 0.08 + Math.sin(time * 47) * 0.05);
      flame.position.y = -7.4;
      flame.scale.set(5 * burn + 0.001, 9 * burn + 0.001, 1);
      flame.visible = burn > 0.01;

      // From dusk at the ground to night.
      const space = smooth(2.2, 5, chapter);
      fog.color.lerpColors(dusk, night, space);
      fog.density = mix(0.013, 0, smooth(1.4, 4.4, chapter));
      planetLook.uniforms['density']!.value = fog.density;
      airLook.uniforms['strength']!.value = smooth(3, 5.5, chapter) * 1.1;
      renderer.setClearColor(fog.color);
      starLook.opacity = smooth(2, 4.6, chapter) * 0.95;
      stars.rotation.y = time * 0.002;
      cloudLook.opacity = 0.34 * smooth(1.2, 2, chapter) * (1 - smooth(3.6, 4.8, chapter));
      clouds.visible = cloudLook.opacity > 0.01;
      clouds.rotation.y = time * 0.006;

      // The camera walks around the craft, first from below and at the end from above, so that the planet comes into view.
      const turn = along([0.5, 1.0, 1.5, 2.2, 2.9, 3.6, 4.2, 4.7], chapter) + Math.sin(time * 0.12) * 0.04;
      const lift = along([0.16, 0.2, -0.16, 0.04, 0.16, 0.26, 0.36, 0.44], chapter);
      const away = along([34, 31, 30, 29, 29, 30, 33, 41], chapter) * (wide ? 1 : 1.75);
      looking.set(0, craft.position.y + (chapter < 1 ? mix(-1.5, 0, chapter) : 0), 0);
      camera.position.set(Math.sin(turn) * Math.cos(lift) * away, looking.y + Math.sin(lift) * away, Math.cos(turn) * Math.cos(lift) * away);
      // Never below the ground.
      camera.position.y = Math.max(camera.position.y, 1.4);
      camera.lookAt(looking);
      ready = true;
      renderer.render(scene, camera);
    },
    resize(width, tall, ratio) {
      renderer.setPixelRatio(ratio);
      renderer.setSize(width, tall, false);
      wide = width > 900;
      camera.aspect = width / tall;
      // The words stand on the left of a wide window and below on a phone: the craft moves out of their way.
      if (wide) camera.setViewOffset(width, tall, -width * 0.2, 0, width, tall);
      else camera.setViewOffset(width, tall, 0, tall * 0.17, width, tall);
      camera.updateProjectionMatrix();
    },
    paint(next) {
      night.set(next.night); accent.set(next.accent); second.set(next.second); light.set(next.light);
      dusk.lerpColors(night, accent, 0.22);
      sky.color.copy(light);
      sky.groundColor.lerpColors(night, accent, 0.4);
      glow.color.copy(accent).lerp(light, 0.25);
      coreLook.color.copy(light).lerp(night, 0.12);
      bandLook.color.copy(accent);
      ringLook.color.copy(light);
      flameLook.color.copy(second).lerp(light, 0.45);
      cloudLook.color.copy(light).lerp(accent, 0.25);
      pods.forEach((one, i) => {
        // Red, white and dark in turn, and the drawing always stands out from it.
        const kind = i % 3;
        one.look.color.copy(kind === 1 ? light : accent);
        if (kind === 2) one.look.color.lerp(night, 0.82).lerp(light, 0.04);
        one.look.emissive.copy(kind === 1 ? second : accent);
        one.sign.color.copy(kind === 1 ? night : light);
        one.lamp.color.copy(second);
      });
      const tone = new Color();
      blocks.forEach((one, i) => city.setColorAt(i, tone.lerpColors(night, accent, 0.12 + one.shade * 0.3).lerp(light, 0.05 + one.shade * 0.12)));
      city.instanceColor!.needsUpdate = true;
    },
    dispose() {
      city.dispose();
      for (const one of waste) one.dispose();
    },
  };
  orbit.paint(colors);
  return orbit;
}
