# geeth.io

The website of GEETH IO: the ERP, and Maya to shape it by drag and drop. It opens with a 3D story that follows the scroll wheel, from a city of separate systems to one craft in orbit.

Angular makes every page ahead as plain HTML. Colors, typefaces and components come from [Geeth Theme](https://github.com/geeth-core/theme), drawings from [Geeth Icons](https://github.com/geeth-core/icons), and everything search engines read from [Geeth SEO](https://github.com/geeth-core/seo).

## Run it

You need Node 24 or newer. The website uses the core libraries from the folders beside it (`../libs/theme`, `../libs/icons`, `../libs/seo`), so clone the root repository, not only this one:

```bash
git clone -b main --recurse-submodules https://github.com/geeth-io/root-maya.geeth.io.git
cd root-maya.geeth.io/geeth.io
npm install
npm start          # http://localhost:4200, reloads when you save
```

Before you push:

```bash
npm run build
npm test
```

## Change it

| To change | Edit |
|---|---|
| A part of the ERP: its text, its questions, how far it is | `src/app/erp.ts` |
| The company, its address, its other websites | `src/app/company.ts` |
| A blog post, or a new one | `src/app/blog/posts.ts` |
| The words of the 3D story | `src/app/pages/home.ts` |
| The 3D scene | `src/app/parts/orbit.ts` |
| A page | `src/app/pages/` |

A new part or post gets its own page, and is added to the sitemap, the feed and `llms.txt` by itself.

**Keep the status labels true.** Each part of the ERP is marked "In preview", "In development" or "Planned" (`state` in `erp.ts`). Change a label only when the product has changed.

Styles that belong to no single page, but that other websites could use, go into Geeth Theme. `src/styles.scss` has only what is special here.

`public/og.png` is the picture on link cards (1200 × 630), taken from the end of the 3D story.

## The 3D story

`voyage.ts` shows the chapters and tells the scene where the visitor is; `orbit.ts` draws it with three.js. The scene is loaded after the page can be read. It takes its colors from the theme, and draws fewer pixels on a slow device. Someone who asked for less motion gets one still picture. Without WebGL, or with data saving on, a painted sky takes its place, and all words stay.

## Putting it online

A push to `main` builds, tests and publishes the website with GitHub Pages. Set this up once:

1. **Settings > Pages > Source:** GitHub Actions. Under **Custom domain**, enter `geeth.io`.
2. **Settings > Secrets and variables > Actions:** a secret `CORE_TOKEN`. Make it at GitHub > Settings > Developer settings > Fine-grained tokens, with read access to the contents of `geeth-core/theme`, `geeth-core/icons` and `geeth-core/seo`.
3. At the domain's provider, point `geeth.io` to GitHub Pages ([GitHub's guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site)).

Without a domain, the website works at the address GitHub gives it: `npm run online` writes the right addresses into all pages.

## Licence

Proprietary, © Geeth LLC. The licences of the packages in it are in `licences.txt` on the website.
