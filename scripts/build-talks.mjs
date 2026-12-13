import { globSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname } from 'node:path';
import { getListedTalk } from '../lib/talk-metadata.mjs';

const talks = [];
for (const path of globSync('src/*/index.md')) {
  try {
    const talk = getListedTalk(readFileSync(path, 'utf8'), basename(dirname(path)));
    if (talk) talks.push(talk);
  } catch (cause) {
    throw new Error(`Failed to read talk metadata from ${path}`, { cause });
  }
}
talks.sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));

mkdirSync('dist', { recursive: true });
writeFileSync('dist/talks.json', `${JSON.stringify(talks, null, 2)}\n`);
