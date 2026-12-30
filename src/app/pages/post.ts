import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { about } from '../about.ts';
import { dateOf, minutesOf, POSTS, wordsOf } from '../blog/posts.ts';
import { area } from '../erp.ts';

@Component({
  selector: 'gio-post',
  imports: [RouterLink],
  template: `
    <div class="g-scroll-line"></div>
    <article>
      <header class="g-page-hero"><div class="g-narrow">
        <nav class="g-crumbs" aria-label="Breadcrumb"><ol><li><a routerLink="/">Home</a></li><li><a routerLink="/blog">Blog</a></li></ol></nav>
        <h1>{{ post.title }}</h1><p class="g-lead">{{ post.description }}</p>
        <p class="by">Geeth LLC · <time [attr.datetime]="post.date">{{ date }}</time> · {{ minutes }} min</p>
      </div></header>
      <div class="g-prose"><div class="g-narrow">
        @for (block of post.body; track $index) {
          @if ('h' in block) { <h2>{{ block.h }}</h2> }
          @else if ('p' in block) { <p>{{ block.p }}</p> }
          @else { <ul>@for (line of block.list; track line) { <li>{{ line }}</li> }</ul> }
        }
        <p class="turn"><a class="g-btn g-primary" [routerLink]="post.see[1]">{{ post.see[0] }}</a></p>
        @if (parts.length) { <p>In the ERP: @for (part of parts; track part.slug; let last = $last) { <a [routerLink]="['/erp', part.slug]">{{ part.name }}</a>{{ last ? '' : ' · ' }} }</p> }
      </div></div>
    </article>
    <section class="g-section g-soft"><div class="g-container"><h2>Read next</h2>
      <div class="g-grid g-three">@for (other of others; track other.slug) { <a class="g-card" [routerLink]="['/blog', other.slug]"><h3>{{ other.title }}</h3><p>{{ other.description }}</p></a> }</div>
    </div></section>
  `,
})
export class BlogPost {
  private readonly index = POSTS.findIndex((one) => one.slug === inject(ActivatedRoute).snapshot.data['slug']);
  protected readonly post = POSTS[this.index]!;
  protected readonly parts = this.post.parts.map(area);
  protected readonly others = [1, 2, 3].map((step) => POSTS[(this.index + step) % POSTS.length]!);
  protected readonly date = dateOf(this.post);
  protected readonly minutes = minutesOf(this.post);

  constructor() {
    const { title, description, slug, date, tags } = this.post, path = `blog/${slug}/`;
    about(`${title} | GEETH IO`, description, path, { article: { title, date, words: wordsOf(this.post), tags }, crumbs: [['Blog', 'blog/'], [title, path]] });
  }
}
