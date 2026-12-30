// The rules behind the things to try, and what the website says about them.

import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

import { POSTS } from '../src/app/blog/posts.ts';
import { AREAS, NOT_AFFILIATED } from '../src/app/erp.ts';
import { COMPANY } from '../src/app/company.ts';
import { cents, offers, problems, RECEIPT, receiptTotal, serial, totals } from '../src/app/parts/model.ts';
import type { Field } from '../src/app/parts/model.ts';

const site = join(import.meta.dirname, '..', 'dist', 'website', 'browser');
const read = (page: string) => readFileSync(join(site, page, 'index.html'), 'utf8');

const fields: Field[] = [
  { id: 1, name: 'Number', kind: 'serial', required: false, unique: false },
  { id: 2, name: 'Supplier', kind: 'text', required: true, unique: false },
  { id: 3, name: 'Email', kind: 'email', required: false, unique: true },
  { id: 4, name: 'Amount', kind: 'number', required: false, unique: false },
];

test('a new record is checked against its fields', () => {
  assert.deepEqual(problems(fields, { 2: 'Badger', 3: 'a@b.co', 4: '12.5' }, []), []);
  assert.deepEqual(problems(fields, { 2: '  ', 3: 'nobody', 4: 'ten' }, []), ['Supplier is required', 'Email: enter a valid email address', 'Amount must be a number']);
  assert.equal(problems(fields, { 2: 'Badger', 3: 'A@B.co' }, [{ 3: 'a@b.co' }]).length, 1, 'no doubles, whatever the case');
  assert.equal(serial(0), 'No. 0001');
});

test('what the API would do names no address', () => {
  const lines = offers(fields);
  assert.ok(lines.some((line) => line.includes('Refuse a record without Supplier')));
  assert.ok(lines.some((line) => line.includes('same Email')));
  for (const line of lines) assert.doesNotMatch(line, /https?:|\/\w|\b(GET|POST|PATCH|DELETE)\b/);
});

test('the sample receipt adds up, and the read total does not', () => {
  assert.equal(receiptTotal(), 5820);
  assert.equal(cents('$58.20'), receiptTotal());
  assert.notEqual(RECEIPT.read, receiptTotal());
});

test('a timesheet adds up its week', () => {
  assert.deepEqual(totals([
    { name: 'Mon', status: 'present', hours: 9 }, { name: 'Tue', status: 'home', hours: 8 }, { name: 'Wed', status: 'sick', hours: 0 },
    { name: 'Thu', status: 'leave', hours: 0 }, { name: 'Fri', status: 'holiday', hours: 0 }, { name: 'Sat', status: 'weekend', hours: 0 },
  ]), { hours: 17, working: 2, leave: 2, overtime: 1 });
});

test('every theme to try is a theme of Geeth Theme', async () => {
  const known = (JSON.parse(readFileSync(join(import.meta.dirname, '..', '..', 'libs', 'theme', 'themes.json'), 'utf8')) as { id: string }[]).map((one) => one.id);
  const source = readFileSync(join(import.meta.dirname, '..', 'src', 'app', 'parts', 'themes.ts'), 'utf8');
  const listed = [...source.slice(source.indexOf('LOOKS'), source.indexOf('type Layer')).matchAll(/\['([a-z]+)', '/g)].map((found) => found[1]!);
  assert.ok(listed.length > 5);
  for (const id of listed) assert.ok(known.includes(id), id);
});

test('posts and parts of the ERP link to each other', () => {
  const slugs = AREAS.map((one) => one.slug);
  for (const post of POSTS) {
    for (const part of post.parts) {
      assert.ok(slugs.includes(part), `${post.slug}: ${part}`);
      assert.ok(read(`blog/${post.slug}`).includes(`href="/erp/${part}"`), `${post.slug} links to ${part}`);
      assert.ok(read(`erp/${part}`).includes(`href="/blog/${post.slug}"`), `${part} links to ${post.slug}`);
    }
  }
});

test('the things to try say that their data is made up', () => {
  assert.ok(read('').includes('made-up data'));
  assert.ok(read('erp/finance').includes('Nothing is uploaded or saved'));
  assert.ok(read('erp/hrms').includes('Nothing is saved'));
});

const pages = () => (readdirSync(site, { recursive: true }) as string[]).filter((file) => file.endsWith('index.html')).map((file) => readFileSync(join(site, file), 'utf8'));

test('there is a still picture for the book and for each spread of it', () => {
  for (const file of ['book.webp', 'book-phone.webp', ...AREAS.map((one) => `spreads/${one.slug}.webp`)]) assert.ok(existsSync(join(site, file)), file);
});

test('every page carries the address and the note about other companies', () => {
  for (const page of pages()) {
    assert.ok(page.includes(COMPANY.street));
    assert.ok(page.includes(NOT_AFFILIATED));
    assert.doesNotMatch(page, /Milwaukee|Cherokee|53221/);
  }
});
