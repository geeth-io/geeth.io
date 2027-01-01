import { afterNextRender, Component, DestroyRef, type ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Colors, Picture, Room, SceneName } from './popup.ts';

export interface Chapter {
  kicker: string;
  title: string;
  text: string;
  links?: { name: string; path?: string; url?: string }[];
}

/** The theme's colors as three.js reads them. Paper stays paper in dark mode, only a little dimmer. */
function colors(): Colors {
  const root = document.documentElement;
  // The book keeps the colors the theme has in light mode: in dark mode an accent can be almost as pale as the paper.
  const probe = document.createElement('i'), pen = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })!;
  probe.dataset['theme'] = root.dataset['theme'] ?? 'geeth';
  probe.dataset['mode'] = 'light';
  document.body.append(probe);
  const read = (color: string) => {
    probe.style.color = color;
    pen.clearRect(0, 0, 1, 1);
    pen.fillStyle = getComputedStyle(probe).color;
    pen.fillRect(0, 0, 1, 1);
    const [r, g, b] = pen.getImageData(0, 0, 1, 1).data;
    return `rgb(${r}, ${g}, ${b})`;
  };
  const mode = root.dataset['mode'] ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const found: Colors = {
    night: read('color-mix(in oklab, var(--gt-accent) 22%, #17121a)'),
    accent: read('var(--gt-accent)'),
    onAccent: read('var(--gt-on-accent)'),
    second: read('var(--gt-second)'),
    light: read(`color-mix(in oklab, var(--gt-accent) 4%, ${mode === 'dark' ? '#e6ded4' : '#fbf5ec'})`),
    marks: [1, 2, 3, 4, 5, 6, 7, 8].map((i) => read(`var(--gt-chart-${i})`)),
    font: getComputedStyle(root).getPropertyValue('--gt-font-heading') || 'sans-serif',
  };
  probe.remove();
  return found;
}

/** Someone who saves data, asks for less motion or has no WebGL gets a still picture, and the 3D code is not loaded. */
const stays = () =>
  !!(navigator as { connection?: { saveData?: boolean } }).connection?.saveData ||
  matchMedia('(prefers-reduced-motion: reduce)').matches ||
  !document.createElement('canvas').getContext('webgl2');

interface Live {
  canvas: HTMLCanvasElement;
  make(popup: typeof import('./popup.ts'), colors: Colors, calm: boolean): Picture;
  /** Where the story is now, and where the picture goes. */
  at(): number;
  room(): Room;
  /** The picture was lost: the still one takes its place. */
  lost(): void;
}

/** Loads the 3D code, draws while the canvas is in sight, and follows the size of the window and the theme. */
async function open({ canvas, make, at, room, lost }: Live, gone: AbortSignal): Promise<void> {
  const small = matchMedia('(max-width: 900px)').matches;
  let picture: Picture;
  try {
    const popup = await import('./popup.ts');
    if (gone.aborted) return;
    picture = make(popup, colors(), small);
  } catch {
    return lost();
  }

  let seen = at(), running = 0, ratio = Math.min(devicePixelRatio, small ? 1.5 : 1.75), slow = 0, last = 0, frames = 0;
  const size = () => picture.resize(canvas.clientWidth, canvas.clientHeight, ratio, room());
  const draw = (seconds: number) => {
    picture.draw(seen, seconds);
    if (frames++ % 30 === 0) canvas.dataset['triangles'] = String(picture.triangles());
  };
  const frame = (now: number) => {
    running = requestAnimationFrame(frame);
    // The picture glides after the page instead of jumping with every turn of the wheel.
    seen += (at() - seen) * Math.min(1, (now - last) / 140);
    // A device that cannot keep up gets fewer pixels.
    if (last && now - last > 34 && now - last < 400) slow++; else slow = Math.max(0, slow - 0.5);
    if (slow > 45 && ratio > 0.8) { ratio = Math.max(0.75, ratio * 0.75); slow = 0; size(); }
    last = now;
    draw(now / 1000);
  };
  const move = (on: boolean) => {
    cancelAnimationFrame(running);
    last = 0;
    if (on) running = requestAnimationFrame((now) => { last = now; frame(now); });
  };
  const inSight = () => { const box = canvas.getBoundingClientRect(); return box.bottom > 0 && box.top < innerHeight; };

  const sizes = new ResizeObserver(size);
  sizes.observe(canvas);
  const sight = new IntersectionObserver(([entry]) => move(entry!.isIntersecting && !document.hidden));
  sight.observe(canvas);
  document.addEventListener('visibilitychange', () => move(!document.hidden && inSight()), { signal: gone });
  // The theme can change at any time, and the book takes its colors.
  const repaint = () => picture.paint(colors());
  const looks = new MutationObserver(repaint);
  looks.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-mode', 'style'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', repaint, { signal: gone });
  // The tags in the scenes are written in the theme's typeface, which may arrive after the first picture.
  void document.fonts.ready.then(() => { if (!gone.aborted) repaint(); });
  canvas.addEventListener('webglcontextlost', (event) => { event.preventDefault(); move(false); canvas.classList.remove('drawn'); lost(); }, { signal: gone });

  size();
  draw(0);
  canvas.classList.add('drawn');
  gone.addEventListener('abort', () => {
    move(false);
    for (const one of [sizes, sight, looks]) one.disconnect();
    picture.dispose();
  });
}

const whenGone = () => {
  const gone = new AbortController();
  inject(DestroyRef).onDestroy(() => gone.abort());
  return gone.signal;
};

/** The opening of the home page: a pop-up book that stays while its chapters pass, and turns as they do. */
@Component({
  selector: 'gio-book',
  imports: [RouterLink],
  template: `
    <section class="gt-story book" #story aria-label="Your business as a pop-up book">
      <div class="gt-story-stage">
        @if (still()) {
          <picture><source media="(max-width: 900px)" srcset="/book-phone.webp"><img src="/book.webp" alt="A pop-up book standing open as a star, with a scene of the business between every two pages"></picture>
        } @else {
          <canvas #canvas aria-hidden="true"></canvas>
        }
        <nav class="rail" aria-label="Chapters of the story">
          <ol>
            @for (chapter of chapters(); track chapter.title; let i = $index) {
              <li><button type="button" (click)="go(i)" [attr.aria-current]="now() === i ? 'step' : null" [attr.aria-label]="'Chapter ' + (i + 1) + ': ' + chapter.kicker" [title]="chapter.kicker"></button></li>
            }
          </ol>
        </nav>
      </div>
      <div class="gt-story-chapters">
        @for (chapter of chapters(); track chapter.title; let first = $first) {
          <div>
            <div class="gt-container">
              <div class="words">
                <p class="gt-kicker">{{ chapter.kicker }}</p>
                @if (first) { <h1>{{ chapter.title }}</h1> } @else { <h2>{{ chapter.title }}</h2> }
                <p class="gt-lead">{{ chapter.text }}</p>
                @if (chapter.links; as links) {
                  <div class="gt-btns">
                    @for (link of links; track link.name; let main = $first) {
                      @if (link.url) { <a class="gt-btn" [class.gt-primary]="main" [class.gt-outline]="!main" [href]="link.url">{{ link.name }}</a> }
                      @else { <a class="gt-btn" [class.gt-primary]="main" [class.gt-outline]="!main" [routerLink]="link.path">{{ link.name }}</a> }
                    }
                  </div>
                }
              </div>
            </div>
          </div>
        }
      </div>
    </section>
  `,
})
export class Book {
  readonly chapters = input.required<Chapter[]>();
  private readonly story = viewChild.required<ElementRef<HTMLElement>>('story');
  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');

  /** The chapter in the middle of the window. */
  protected readonly now = signal(0);
  protected readonly still = signal(false);

  constructor() {
    const gone = whenGone();
    afterNextRender(() => {
      const follow = () => this.now.set(Math.round(this.progress() * (this.chapters().length - 1)));
      addEventListener('scroll', follow, { passive: true, signal: gone });
      follow();
      if (stays()) return this.still.set(true);
      const canvas = this.canvas()!.nativeElement;
      void open({
        canvas,
        make: (popup, found, calm) => popup.createBook(canvas, found, calm),
        at: () => this.progress(),
        room: () => this.room(canvas),
        lost: () => this.still.set(true),
      }, gone);
    });
  }

  /** The part of the window that the words leave free: beside them, and on a narrow window above them. */
  private room(canvas: HTMLCanvasElement): Room {
    const words = [...this.story().nativeElement.querySelectorAll<HTMLElement>('.words')];
    const width = canvas.clientWidth, height = canvas.clientHeight, bar = 71;
    if (width > 900 && innerWidth > 900) {
      const taken = (Math.max(...words.map((one) => one.getBoundingClientRect().right)) + 24) / width;
      return { u: taken + (1 - taken) / 2 - 0.01, v: 0.52, wide: 1 - taken - 0.02, high: 0.82 };
    }
    // Narrow: the stage is the upper part of the window, and the words are below it.
    return { u: 0.5, v: (bar + height) / 2 / height, wide: 0.96, high: (height - bar) / height };
  }

  private progress(): number {
    const { top, height } = this.story().nativeElement.getBoundingClientRect();
    return Math.min(1, Math.max(0, -top / Math.max(1, height - innerHeight)));
  }

  protected go(chapter: number): void {
    const story = this.story().nativeElement, top = story.getBoundingClientRect().top + scrollY;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    scrollTo({ top: top + (chapter / (this.chapters().length - 1)) * (story.offsetHeight - innerHeight), behavior: still ? 'instant' : 'smooth' });
  }
}

/** One spread of the book, which opens when it comes into view. */
@Component({
  selector: 'gio-spread',
  host: { class: 'spread' },
  template: `
    @if (still()) { <img [src]="'/spreads/' + scene() + '.webp'" [alt]="label()" width="720" height="520"> }
    @else { <canvas #canvas role="img" [attr.aria-label]="label()"></canvas> }
  `,
})
export class Spread {
  readonly scene = input.required<SceneName>();
  readonly label = input.required<string>();
  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');
  protected readonly still = signal(false);

  constructor() {
    const gone = whenGone();
    afterNextRender(() => {
      if (stays()) return this.still.set(true);
      const canvas = this.canvas()!.nativeElement;
      let began = 0;
      void open({
        canvas,
        make: (popup, found, calm) => popup.createSpread(canvas, this.scene(), found, calm),
        at: () => Math.min(1, (performance.now() - (began ||= performance.now() + 150)) / 1600),
        room: () => ({ u: 0.5, v: 0.5, wide: 0.98, high: 0.96 }),
        lost: () => this.still.set(true),
      }, gone);
    });
  }
}
