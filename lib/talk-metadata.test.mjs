import { describe, expect, test } from 'vitest';
import { getListedTalk, transformTalkMetadata } from './talk-metadata.mjs';

const markdownWithTalk = `---
marp: true
title: こんにちは useTransition
author: すばる / su8ru
talk:
  slug: 260408-react-study
  date: 2026-04-08
  event: React.study vol.01@sapporo #hokkaido_js
---

# {{ title }}

{{ talk.label }}

<{{ urls.short }}>
`;

describe('getListedTalk', () => {
  const slug = '260408-react-study';
  const withFields = (fields) => markdownWithTalk.replace('talk:\n', `talk:\n${fields}\n`);

  test('lists by default and exports only public fields, preserving event hashtags', () => {
    expect(getListedTalk(markdownWithTalk, slug)).toStrictEqual({
      id: slug,
      title: 'こんにちは useTransition',
      date: '2026-04-08',
      event: 'React.study vol.01@sapporo #hokkaido_js',
      url: 'https://slides.su8ru.dev/260408-react-study',
      image: 'https://slides.su8ru.dev/260408-react-study/index.jpg',
    });
  });

  test('includes the related work when specified', () => {
    const markdown = withFields('  listed: true\n  work: hupass');
    expect(getListedTalk(markdown, slug).work).toBe('hupass');
  });

  test('omits unlisted talks while still rendering their slides', () => {
    const markdown = withFields('  listed: false');
    expect(getListedTalk(markdown, slug)).toBeUndefined();
    expect(transformTalkMetadata(markdown)).toContain(
      'url: https://slides.su8ru.dev/260408-react-study',
    );
  });

  test.each([
    [withFields('  listed: no'), 'talk.listed'],
    [withFields('  listd: false'), 'unknown talk field'],
    [withFields('  work: ""'), 'talk.work'],
    [markdownWithTalk.replace('2026-04-08', '2026-02-29'), 'talk.date'],
    [markdownWithTalk.replace(slug, '../deck'), 'talk.slug'],
    [markdownWithTalk.replace(/^title:.+$/m, ''), 'title is required'],
    ['# No metadata', 'talk metadata is required'],
  ])('rejects invalid metadata %#', (markdown, error) => {
    expect(() => getListedTalk(markdown, slug)).toThrow(error);
  });

  test('requires a matching directory to prevent broken links and duplicate IDs', () => {
    expect(() => getListedTalk(markdownWithTalk, '260408-other')).toThrow('directory name');
  });
});

describe('transformTalkMetadata', () => {
  test('injects metadata directives and expands placeholders', () => {
    const transformed = transformTalkMetadata(markdownWithTalk);

    expect(transformed).toContain("description: '2026-04-08 | React.study vol.01@sapporo #hokkaido_js'");
    expect(transformed).toContain("footer: '2026-04-08 | React.study vol.01@sapporo #hokkaido_js'");
    expect(transformed).toContain('image: https://slides.su8ru.dev/260408-react-study/index.jpg');
    expect(transformed).toContain('url: https://slides.su8ru.dev/260408-react-study');
    expect(transformed).toContain('# こんにちは useTransition');
    expect(transformed).toContain('<https://s.su8.run/260408-react-study>');
    expect(transformed).not.toContain('{{');
  });

  test('keeps legacy markdown without talk metadata unchanged', () => {
    const legacy = `---
marp: true
title: Legacy
---

# Legacy
`;

    expect(transformTalkMetadata(legacy)).toBe(legacy);
  });

  test('rejects placeholders without talk metadata', () => {
    const legacy = `---
marp: true
title: Legacy
---

# {{ title }}
`;

    expect(() => transformTalkMetadata(legacy)).toThrow('placeholder requires talk frontmatter');
  });

  test('rejects unknown placeholders', () => {
    expect(() => transformTalkMetadata(`${markdownWithTalk}\n{{ urls.missing }}\n`)).toThrow(
      'unknown placeholder: urls.missing',
    );
  });

  test('requires talk slug, date, and event', () => {
    const missingSlug = `---
marp: true
title: Missing slug
talk:
  date: 2026-04-08
  event: React.study vol.01@sapporo #hokkaido_js
---

# Missing slug
`;

    expect(() => transformTalkMetadata(missingSlug)).toThrow('talk.slug is required');
  });
});
