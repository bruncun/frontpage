import { decodeHTML } from 'entities';
import type { parseFeed as readXml } from 'feedsmith';
import { parseDate } from './date.ts';
import { itemId } from './item-id.ts';
import type { Feed, Item } from './types.ts';

type Xml = Extract<ReturnType<typeof readXml<string>>, { format: 'rss' | 'atom' | 'rdf' }>;
type Of<F extends Xml['format']> = Extract<Xml, { format: F }>['feed'];
type AtomEntry = NonNullable<Of<'atom'>['entries']>[number];
type RssItem = NonNullable<Of<'rss'>['items']>[number];
type RdfItem = NonNullable<Of<'rdf'>['items']>[number];

/** One item before normalization. All formats map to this shape. */
type Fields = {
  guid?: string | undefined;
  link?: string | undefined;
  title?: string | undefined;
  author?: string | undefined;
  date?: string | undefined;
  summary?: string | undefined;
  content?: string | undefined;
};

export type Document = { feed: Feed; items: Item[] };

const text = (value: string | undefined) => {
  const trimmed = value?.trim();
  return trimmed === '' ? undefined : trimmed;
};

/** Feeds often encode entities two times. The XML reader removes only one level. */
const plain = (value: string | undefined) => text(decodeHTML(value ?? '')) ?? '';

/** Skips a missing value, so that an optional field is absent and not `undefined`. */
function assign<T, K extends keyof T>(target: T, key: K, value: T[K] | undefined) {
  if (value !== undefined) target[key] = value;
}

const alternate = (links: AtomEntry['links']) =>
  links?.find((link) => link.rel === undefined || link.rel === 'alternate')?.href;

const atomTitle = (title: AtomEntry['title'] | undefined) =>
  title?.type === 'html' || title?.type === 'xhtml'
    ? title.value.replaceAll(/<[^<>]*>/g, '')
    : title?.value;

const rssAuthor = (item: RssItem) => item.dc?.creators?.[0] ?? item.authors?.[0]?.name;

const fromRss = (item: RssItem): Fields => ({
  guid: item.guid?.value,
  link: item.link,
  title: item.title,
  author: rssAuthor(item),
  date: item.pubDate ?? item.dc?.dates?.[0],
  summary: item.description,
  content: item.content?.encoded,
});

const fromAtom = (entry: AtomEntry): Fields => ({
  guid: entry.id,
  link: alternate(entry.links),
  title: atomTitle(entry.title),
  author: entry.authors?.[0]?.name,
  date: entry.published ?? entry.updated,
  summary: entry.summary?.value,
  content: entry.content?.value,
});

const fromRdf = (item: RdfItem): Fields => ({
  guid: item.rdf?.about,
  link: item.link,
  title: item.title,
  author: item.dc?.creators?.[0],
  date: item.dc?.dates?.[0],
  summary: item.description,
  content: item.content?.encoded,
});

function toItem(feedUrl: string, fields: Fields): Item {
  const title = plain(fields.title);
  const link = text(fields.link);
  const rawDate = text(fields.date);
  const item: Item = {
    id: itemId(feedUrl, { guid: text(fields.guid), link, rawTitle: text(fields.title), rawDate }),
    title,
  };
  assign(item, 'link', link);
  assign(item, 'author', text(plain(fields.author)));
  assign(item, 'publishedAt', parseDate(rawDate));
  assign(item, 'unsafeSummaryHtml', text(fields.summary));
  assign(item, 'unsafeContentHtml', text(fields.content));
  return item;
}

function readParts(xml: Xml) {
  if (xml.format === 'atom') {
    const { title, subtitle, links, entries = [] } = xml.feed;
    const head = { title: atomTitle(title), link: alternate(links), about: subtitle?.value };
    return { ...head, items: entries.map(fromAtom) };
  }
  const { title, link, description: about } = xml.feed;
  const items =
    xml.format === 'rss'
      ? (xml.feed.items ?? []).map(fromRss)
      : (xml.feed.items ?? []).map(fromRdf);
  return { title, link, about, items };
}

export function normalize(xml: Xml, feedUrl: string): Document {
  const { title, link, about, items } = readParts(xml);
  const feed: Feed = { title: plain(title) };
  assign(feed, 'siteUrl', text(link));
  assign(feed, 'unsafeDescriptionHtml', text(about));
  return { feed, items: items.map((fields) => toItem(feedUrl, fields)) };
}
