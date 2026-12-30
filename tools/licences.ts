// Puts the licences of the packages and the typefaces next to the pages: npm run build does this at the end.
// Angular writes them to a folder that is not published, but they have to come with the website.

import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const site = join(root, 'dist', 'website', 'browser');
const read = (...path: string[]) => readFileSync(join(...path), 'utf8').trim();
const line = '='.repeat(80);

// All typefaces have the same licence. The makers are named here, and each folder has the text for its own.
const folder = join(site, 'typefaces');
const names = existsSync(folder) ? readdirSync(folder) : [];
const makers = names.map((name) => {
  const text = read(folder, name, 'LICENSE');
  if (!/SIL Open Font License/i.test(text)) throw new Error(`${name} has another licence`);
  return `${/^.*copyright.*$/im.exec(text)?.[0].trim() ?? name}\n  typefaces/${name}/LICENSE`;
});
const parts = [read(root, 'NOTICE.txt')];
if (names.length) parts.push(`The typefaces (SIL Open Font License 1.1, with the text of the first one)\n\n${makers.join('\n')}\n\n${read(folder, names[0]!, 'LICENSE')}`);
parts.push(`The packages\n\n${read(root, 'dist', 'website', '3rdpartylicenses.txt')}`);
writeFileSync(join(site, 'licences.txt'), parts.join(`\n\n${line}\n\n`) + '\n');
