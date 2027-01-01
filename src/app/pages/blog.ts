import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { about } from '../about.ts';
import { dateOf, minutesOf, POSTS } from '../blog/posts.ts';
import { Icon } from '../parts/icon.ts';

@Component({
  selector: 'gio-blog',
  imports: [Icon, RouterLink],
  template: `
    <section class="gt-page-hero"><div class="gt-container"><span class="gt-eyebrow">Blog</span><h1>Plain words about business software</h1><p class="gt-lead">ERP, payroll, supply chains, AI and the cloud, for people who have a company to run.</p></div></section>
    <section class="gt-section"><div class="gt-container">
      <div class="gt-bento">
        @for (post of posts; track post.slug) {
          <a class="gt-card gt-glow gt-fly" [class.gt-wide]="$first" [routerLink]="['/blog', post.slug]">
            <gio-icon class="gt-icon" [name]="post.icon" /><h2 class="small">{{ post.title }}</h2><p>{{ post.description }}</p>
            <span class="gt-note"><time [attr.datetime]="post.date">{{ date(post) }}</time> · {{ minutes(post) }} min</span>
          </a>
        }
      </div>
      <p class="turn"><a href="blog/feed.xml">Follow by RSS</a></p>
    </div></section>
  `,
})
export class Blog {
  protected readonly posts = POSTS;
  protected readonly date = dateOf;
  protected readonly minutes = minutesOf;

  constructor() {
    about('Blog: ERP, payroll, supply chain and AI | GEETH IO', 'Short, practical posts about ERP, changing systems, receipt scanning, payroll, supply chains, AI in business software and your first cloud launch.', 'blog/', { crumbs: [['Blog', 'blog/']], type: 'CollectionPage' });
  }
}
