import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from 'vitest';

test('publishes a complete, ordered list and removes talks that become unlisted', ({ onTestFinished }) => {
  const root = mkdtempSync(join(tmpdir(), 'slides-talks-'));
  onTestFinished(() => rmSync(root, { recursive: true, force: true }));

  const writeDeck = (slug, date, listed = true) => {
    const dir = join(root, 'src', slug);
    mkdirSync(dir, { recursive: true });
    const talk = { slug, date, event: 'LT #1', listed };
    writeFileSync(join(dir, 'index.md'), `---\ntitle: ${slug}\ntalk: ${JSON.stringify(talk)}\n---\n`);
  };
  const build = () => {
    const script = fileURLToPath(new URL('./build-talks.mjs', import.meta.url));
    execFileSync(process.execPath, [script], { cwd: root });
    return JSON.parse(readFileSync(join(root, 'dist/talks.json'), 'utf8'));
  };

  writeDeck('260408-react', '2026-04-08');
  writeDeck('260603-workers', '2026-06-03');
  writeDeck('260603-astro', '2026-06-03');
  writeFileSync(join(root, 'src/index.md'), '# 旧一覧');
  expect(build().map(({ id }) => id)).toEqual(['260603-astro', '260603-workers', '260408-react']);

  writeDeck('260603-workers', '2026-06-03', false);
  expect(build().map(({ id }) => id)).toEqual(['260603-astro', '260408-react']);
});
