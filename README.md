# geeth.io

The website of GEETH IO: the ERP, and Maya to shape it by drag and drop. It opens with a pop-up book in 3D: scrolling turns its pages, a paper scene stands up on each spread, and at the end the book opens into a star with every part around one spine.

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
| The words beside the book | `src/app/pages/home.ts` |
| The book, its pages and the star | `src/app/parts/popup.ts` |
| The scenes that stand up from the pages | `src/app/parts/scenes.ts` |
| The paper and its colors, the tags in the scenes | `src/app/parts/paper.ts`, `moments.ts` |
| The things to try on the home page | `src/app/parts/playground.ts`, one file each; their rules in `model.ts` |
| A page | `src/app/pages/` |

A post names the parts of the ERP it is about (`parts`), and the two link to each other. A new part or post gets its own page, and is added to the sitemap, the feed and `llms.txt` by itself.

**Keep the status labels true.** Each part of the ERP is marked "In preview", "In development" or "Planned" (`state` in `erp.ts`). Change a label only when the product has changed.

Styles that belong to no single page, but that other websites could use, go into Geeth Theme. `src/styles.scss` has only what is special here.

`public/og.png` is the picture on link cards (1200 × 630): the closed book beside the first words of the home page.

## The pop-up book

`book.ts` shows the chapters and tells the scene where the visitor is; `popup.ts` draws the book with three.js, and `scenes.ts` makes what stands on each spread. The page of each part of the ERP opens one spread with the same code. The 3D code is loaded after the page can be read. It takes its colors from the theme, casts shadows from one light, and draws fewer pixels on a slow device. Someone who asked for less motion, saves data or has no WebGL gets a still picture instead (`public/book.webp`, `book-phone.webp` and `spreads/`), and the 3D code is not loaded. The still pictures were taken from the scene in the Geeth theme; take them again when a scene changes.

## Putting it online

A push to `main` puts the website online with GitHub Pages (**Settings > Pages > Source:** GitHub Actions). The core libraries are private, so there are two ways:

- **With the secret `CORE_TOKEN`**, GitHub builds, tests and publishes every push. Make a token at GitHub > Settings > Developer settings > Fine-grained tokens, with `geeth-core` as resource owner and read access to the contents of `theme`, `icons` and `seo`. Save it in this repository, under **Settings > Secrets and variables > Actions > Secrets > New repository secret**, with exactly the name `CORE_TOKEN`.
- **Without it**, run `npm run finish` before you push. It builds and tests the website on your computer, and sends the finished pages to the branch `gh-pages`. The push then puts those online.

The website is at [geeth.io](https://geeth.io), and `www.geeth.io` leads there. The domain is set under **Settings > Pages > Custom domain**. GitHub tells each deploy the address, and `tools/online.ts` writes it into all pages. So after a change of the domain, run the workflow `website` again (**Actions > website > Run workflow**): until then the pages name the old address.

Keep **Enforce HTTPS** ticked there. Without it, somebody who types `http://` stays on a page that is not encrypted.

## Licence

Proprietary, © Geeth LLC. The licences of the packages in it are in `licences.txt` on the website.
