import { afterNextRender, Component, DestroyRef, type ElementRef, inject, input, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Colors, Orbit } from './orbit.ts';

export interface Chapter {
  kicker: string;
  title: string;
  text: string;
  /** Which parts of the ERP light up, by their place in "icons". */
  shows?: number[];
  links?: { name: string; path?: string; url?: string }[];
}

const DARK = '#07060c';

/** The opening of the home page: a 3D scene that stays while its chapters pass. Without WebGL, the words remain. */
@Component({
  selector: 'gio-voyage',
  imports: [RouterLink],
  template: `
    <section class="g-story voyage" #story aria-label="From the ground to orbit">
      <div class="g-story-stage"><canvas #canvas aria-hidden="true"></canvas></div>
      <div class="g-story-chapters">
        @for (chapter of chapters(); track chapter.title; let first = $first) {
          <div>
            <div class="g-container">
              <div class="words">
                <p class="g-kicker">{{ chapter.kicker }}</p>
                @if (first) { <h1>{{ chapter.title }}</h1> } @else { <h2>{{ chapter.title }}</h2> }
                <p class="g-lead">{{ chapter.text }}</p>
                @if (chapter.links; as links) {
                  <div class="g-btns">
                    @for (link of links; track link.name; let main = $first) {
                      @if (link.url) { <a class="g-btn" [class.g-primary]="main" [class.g-outline]="!main" [href]="link.url">{{ link.name }}</a> }
                      @else { <a class="g-btn" [class.g-primary]="main" [class.g-outline]="!main" [routerLink]="link.path">{{ link.name }}</a> }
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
export class Voyage {
  readonly chapters = input.required<Chapter[]>();
  readonly icons = input.required<string[]>();
  private readonly story = viewChild.required<ElementRef<HTMLElement>>('story');
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  constructor() {
    const gone = new AbortController();
    inject(DestroyRef).onDestroy(() => gone.abort());
    afterNextRender(() => { void this.start(gone.signal); });
  }

  private async start(signal: AbortSignal): Promise<void> {
    const canvas = this.canvas().nativeElement, story = this.story().nativeElement;
    // Someone who saves data gets the words and the painted sky.
    if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const small = matchMedia('(max-width: 900px)').matches;
    let orbit: Orbit;
    try {
      const { createOrbit } = await import('./orbit.ts');
      if (signal.aborted) return;
      orbit = createOrbit(canvas, this.icons(), this.chapters().map((one) => one.shows ?? []), this.colors(), small || still);
    } catch {
      return; // No WebGL here: the painted sky stays.
    }

    let at = 0, seen = 0, running = 0, ratio = Math.min(devicePixelRatio, small ? 1.5 : 1.75), slow = 0, last = 0;
    const size = () => { orbit.resize(canvas.clientWidth, canvas.clientHeight, ratio); if (still) orbit.draw(1, 0); };
    const frame = (now: number) => {
      running = requestAnimationFrame(frame);
      // The picture glides after the page instead of jumping with every turn of the wheel.
      seen += (at - seen) * Math.min(1, (now - last) / 140);
      // A device that cannot keep up gets fewer pixels.
      if (last && now - last > 34 && now - last < 400) slow++; else slow = Math.max(0, slow - 0.5);
      if (slow > 45 && ratio > 0.8) { ratio = Math.max(0.75, ratio * 0.75); slow = 0; size(); }
      last = now;
      orbit.draw(seen, now / 1000);
    };
    const move = (on: boolean) => {
      cancelAnimationFrame(running);
      last = 0;
      if (on && !still) running = requestAnimationFrame((now) => { last = now; frame(now); });
    };

    const progress = () => { const { top, height } = story.getBoundingClientRect(); return Math.min(1, Math.max(0, -top / Math.max(1, height - innerHeight))); };
    at = seen = progress();
    addEventListener('scroll', () => { at = progress(); }, { passive: true, signal });
    const sizes = new ResizeObserver(size);
    sizes.observe(canvas);
    const sight = new IntersectionObserver(([entry]) => move(entry!.isIntersecting && !document.hidden));
    sight.observe(story);
    document.addEventListener('visibilitychange', () => move(!document.hidden && story.getBoundingClientRect().bottom > 0), { signal });
    // The theme can change at any time, and the scene takes its colors.
    const looks = new MutationObserver(() => { orbit.paint(this.colors()); if (still) orbit.draw(1, 0); });
    looks.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-mode', 'style'] });
    canvas.addEventListener('webglcontextlost', (event) => { event.preventDefault(); move(false); canvas.classList.remove('drawn'); }, { signal });

    size();
    if (!still) orbit.draw(seen, 0);
    canvas.classList.add('drawn');
    signal.addEventListener('abort', () => {
      move(false);
      for (const one of [sizes, sight, looks]) one.disconnect();
      orbit.dispose();
    });
  }

  /** The theme's colors as three.js reads them. The sky is always dark, with a touch of the theme's banner. */
  private colors(): Colors {
    const probe = document.createElement('i'), pen = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })!;
    document.body.append(probe);
    const read = (color: string) => {
      probe.style.color = color;
      pen.clearRect(0, 0, 1, 1);
      pen.fillStyle = getComputedStyle(probe).color;
      pen.fillRect(0, 0, 1, 1);
      const [r, g, b] = pen.getImageData(0, 0, 1, 1).data;
      return `rgb(${r}, ${g}, ${b})`;
    };
    const colors = {
      night: read(`color-mix(in oklab, var(--g-banner) 20%, ${DARK})`),
      accent: read('oklch(from var(--g-banner) clamp(0.42, l, 0.68) calc(c * 1.25) h)'),
      second: read('oklch(from var(--g-banner) 0.76 calc(c * 0.95) calc(h + 28))'),
      light: read('color-mix(in oklab, var(--g-banner) 5%, #fff8f0)'),
    };
    probe.remove();
    return colors;
  }
}
