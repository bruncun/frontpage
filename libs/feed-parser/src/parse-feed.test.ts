import * as fc from 'fast-check';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseFeed } from './index.ts';

const feedUrl = 'https://example.com/feed.xml';
const fixture = (name: string) => readFileSync(new URL(`fixtures/${name}`, import.meta.url));
const bytes = (text: string) => new TextEncoder().encode(text);
const rss = (items: string) =>
  bytes(`<rss version="2.0"><channel><title>Blog</title>${items}</channel></rss>`);

function parse(input: Uint8Array, contentType?: string) {
  const result = parseFeed({ bytes: input, contentType, feedUrl });
  if (!result.ok) throw new Error(result.error.code);
  return result;
}

const ids = (input: Uint8Array, url = feedUrl) => {
  const result = parseFeed({ bytes: input, feedUrl: url });
  return result.ok ? result.items.map((item) => item.id) : [];
};

describe('formats', () => {
  it.each(['rss2.xml', 'atom.xml', 'rdf.xml'])('normalizes %s to one item type', (name) => {
    const { feed, items, isPartial } = parse(fixture(name));

    expect(isPartial).toBe(false);
    expect(feed).toEqual({
      title: 'Blog',
      siteUrl: 'https://example.com/',
      unsafeDescriptionHtml: 'News',
    });
    expect(items).toEqual([
      {
        id: items[0]?.id,
        title: 'First',
        link: 'https://example.com/1',
        author: 'Ana',
        publishedAt: '2025-01-06T10:00:00.000Z',
        unsafeSummaryHtml: 'Short',
        unsafeContentHtml: '<p>Full</p>',
      },
    ]);
  });
});

describe('encodings and entities', () => {
  it.each(['utf8.xml', 'latin1.xml'])('decodes %s', (name) => {
    expect(parse(fixture(name)).items[0]?.title).toBe('Café à São Paulo');
  });

  it('decodes Windows-1252', () => {
    expect(parse(fixture('windows1252.xml')).items[0]?.title).toBe('“Quoted” – it’s €5');
  });

  it('uses the charset of the Content-Type', () => {
    const input = Buffer.from(
      '<rss version="2.0"><channel><title>Café</title></channel></rss>',
      'latin1',
    );

    expect(parse(input, 'text/xml; charset="ISO-8859-1"').feed.title).toBe('Café');
  });

  it('ignores an unknown charset', () => {
    expect(parse(rss(''), 'text/xml; charset=nope').feed.title).toBe('Blog');
  });

  it('reads UTF-16 with a byte order mark', () => {
    const input = Buffer.from(
      '\uFEFF<rss version="2.0"><channel><title>Sixteen</title></channel></rss>',
      'utf16le',
    );

    expect(parse(input).feed.title).toBe('Sixteen');
  });

  it('normalizes entities in titles and keeps descriptions as HTML', () => {
    const [item] = parse(fixture('entities.xml')).items;

    expect(item?.title).toBe('Fish & Chips — ’s \u00A0end');
    expect(item?.unsafeSummaryHtml).toBe('<p>A &amp; B</p>');
  });
});

describe('fields', () => {
  it('accepts an item without description, author or date', () => {
    const [item] = parse(fixture('missing.xml')).items;

    expect(item).toStrictEqual({ id: item?.id, title: 'Only a title' });
  });

  it.each([
    ['2025-01-06T10:00:00+01:00', '2025-01-06T09:00:00.000Z'],
    ['2025-01-06 10:00:00', '2025-01-06T10:00:00.000Z'],
    ['2025-01-06', '2025-01-06T00:00:00.000Z'],
    ['Mon, 06 Jan 2025 10:00:00 GMT', '2025-01-06T10:00:00.000Z'],
    ['6 Jan 2025 10:00 EST', '2025-01-06T15:00:00.000Z'],
    ['Mon, 06 Jan 2025 10:00:00 CET', '2025-01-06T09:00:00.000Z'],
    ['January 6, 2025', '2025-01-06T00:00:00.000Z'],
  ])('parses the date %s', (raw, expected) => {
    const input = rss(`<item><title>a</title><pubDate>${raw}</pubDate></item>`);

    expect(parse(input).items[0]?.publishedAt).toBe(expected);
  });

  it.each(['yesterday', 'item 12', '2025-99-99'])('omits the unreadable date %s', (raw) => {
    const input = rss(`<item><title>a</title><pubDate>${raw}</pubDate></item>`);

    expect(parse(input).items[0]).not.toHaveProperty('publishedAt');
  });
});

describe('bad input', () => {
  it.each(['truncated.xml', 'mismatched.xml'])('gives a partial result for %s', (name) => {
    const { feed, items, isPartial } = parse(fixture(name));

    expect(isPartial).toBe(true);
    expect(feed.title).toBe('Blog');
    expect(items.map((item) => item.title)).toEqual(['Good']);
  });

  it.each([
    [fixture('broken.xml'), 'malformed-xml'],
    [fixture('xxe.xml'), 'external-entity'],
    [bytes('<html><body>Not a feed</body></html>'), 'unsupported-format'],
    [
      bytes('{"version":"https://jsonfeed.org/version/1.1","title":"J","items":[]}'),
      'unsupported-format',
    ],
    [bytes(''), 'unsupported-format'],
  ])('gives a clear error (%#)', (input, code) => {
    const result = parseFeed({ bytes: input, feedUrl });

    expect(result).toMatchObject({ ok: false, error: { code } });
  });

  it.each(['not a url', 'file:///etc/passwd'])('rejects the feed URL %s', (url) => {
    const result = parseFeed({ bytes: rss(''), feedUrl: url });

    expect(result).toMatchObject({ ok: false, error: { code: 'invalid-input' } });
  });

  it('never throws on random input', async () => {
    const chunk = fc.constantFrom(
      '<rss version="2.0">',
      '<channel>',
      '<item>',
      '</item>',
      '<title>',
      'a&',
      '<!DOCTYPE x>',
      ']]>',
    );
    const input = fc.oneof(
      fc.uint8Array(),
      fc.array(chunk).map((parts) => bytes(parts.join(''))),
    );

    await fc.assert(
      fc.property(input, (random) => {
        expect(parseFeed({ bytes: random, feedUrl }).ok).toBeTypeOf('boolean');
      }),
    );
  });
});

describe('item IDs', () => {
  const item = (fields: string) => rss(`<item>${fields}</item>`);

  it('gives the same IDs for the same input', async () => {
    await fc.assert(
      fc.property(fc.stringMatching(/^[a-z0-9]{1,20}$/), (guid) => {
        const input = item(`<title>a</title><guid>${guid}</guid>`);
        expect(ids(input)).toEqual(ids(input));
        expect(ids(input)[0]).toMatch(/^[\da-f]{64}$/);
      }),
    );
  });

  it('keeps the ID when other fields change and the guid stays', () => {
    expect(ids(item('<title>a</title><guid>g</guid>'))).toEqual(
      ids(item('<title>b</title><link>https://example.com/b</link><guid>g</guid>')),
    );
  });

  it('uses the link when there is no guid', () => {
    expect(ids(item('<title>a</title><link>https://example.com/1</link>'))).toEqual(
      ids(item('<title>b</title><link>https://example.com/1</link>')),
    );
  });

  it('uses the title and date when there is no guid and no link', () => {
    const first = ids(item('<title>a</title><pubDate>2025-01-06</pubDate>'));

    expect(first).toEqual(ids(item('<title>a</title><pubDate>2025-01-06</pubDate>')));
    expect(first).not.toEqual(ids(item('<title>a</title><pubDate>2025-01-07</pubDate>')));
    expect(first).not.toEqual(ids(item('<title>b</title><pubDate>2025-01-06</pubDate>')));
  });

  it('gives different IDs in different feeds', () => {
    const input = item('<title>a</title><guid>g</guid>');

    expect(ids(input)).not.toEqual(ids(input, 'https://other.example/feed'));
  });

  it('does not confuse a guid with a link of the same text', () => {
    expect(ids(item('<title>a</title><guid>https://example.com/1</guid>'))).not.toEqual(
      ids(item('<title>a</title><link>https://example.com/1</link>')),
    );
  });
});
