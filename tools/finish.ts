// Sends the finished pages to the branch gh-pages: npm run finish (it builds and tests them first).
// GitHub puts them online when it cannot build the website itself, see .github/workflows/website.yml.

import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const site = join(root, 'dist', 'website', 'browser');
if (!existsSync(join(site, 'index.html'))) throw new Error('There are no finished pages yet: npm run build');

// The commit is made with an index of its own, so nothing changes in the working folder or in what is staged.
const temporary = mkdtempSync(join(tmpdir(), 'geeth-io-'));
const git = (...args: string[]) =>
  execFileSync('git', ['-c', 'core.autocrlf=false', '-c', 'core.safecrlf=false', ...args], {
    cwd: root,
    encoding: 'utf8',
    env: { ...process.env, GIT_INDEX_FILE: join(temporary, 'index') },
    stdio: ['ignore', 'pipe', 'inherit'],
  }).trim();

try {
  git(`--work-tree=${site}`, 'add', '--all', '--force', '.');
  const pages = git('write-tree');
  const last = git('ls-remote', 'origin', 'refs/heads/gh-pages').split('\t')[0];
  if (last) git('fetch', '--quiet', 'origin', 'gh-pages');
  if (last && git('rev-parse', `${last}^{tree}`) === pages) {
    console.log('gh-pages has these pages already.');
  } else {
    const commit = git('commit-tree', pages, ...(last ? ['-p', last] : []), '-m', `The website, finished from ${git('rev-parse', '--short', 'HEAD')}`);
    git('push', '--quiet', 'origin', `${commit}:refs/heads/gh-pages`);
    console.log('Sent to gh-pages. The next push to main puts them online.');
  }
} finally {
  rmSync(temporary, { recursive: true, force: true });
}
