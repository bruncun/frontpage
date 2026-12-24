import { createHash } from 'node:crypto';

export type IdSource = {
  /** RSS `guid`, Atom `id` or RDF `rdf:about`. */
  guid?: string | undefined;
  link?: string | undefined;
  /** The title before our entity decoding, for the same reason as `rawDate`. */
  rawTitle?: string | undefined;
  /** The date text from the feed, not the parsed date: parser changes must not change IDs. */
  rawDate?: string | undefined;
};

/** Read state and bookmarks use this value. A change to it later loses them. */
export function itemId(feedUrl: string, source: IdSource): string {
  const { guid, link, rawTitle, rawDate } = source;
  let identity = ['title', rawTitle ?? '', rawDate ?? ''];
  if (link !== undefined) identity = ['link', link];
  if (guid !== undefined) identity = ['guid', guid];
  // JSON keeps the parts apart: joined text would read "ab" + "c" the same as "a" + "bc".
  return createHash('sha256')
    .update(JSON.stringify([feedUrl, ...identity]))
    .digest('hex');
}
