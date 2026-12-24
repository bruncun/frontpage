const itemStart = /<(?:item|entry)[\s>]/g;

/** Limits the work that a large bad document can cause. */
const maxItems = 500;

/** A complete block, found with `indexOf` so that hostile input cannot cause slow backtracking. */
function blockAt(xml: string, start: number): string | undefined {
  const tag = xml.startsWith('<item', start) ? '</item>' : '</entry>';
  const end = xml.indexOf(tag, start);
  return end === -1 ? undefined : xml.slice(start, end + tag.length);
}

/**
 * Splits a bad document into small documents, one for each complete item, so that one bad item
 * does not remove the others. Returns the text before the first item and after the last.
 */
export function splitItems(xml: string) {
  const starts = Array.from(xml.matchAll(itemStart), (match) => match.index);
  const head = xml.slice(0, starts[0] ?? 0);
  const root = /<(rss|feed|rdf:RDF)[\s>]/.exec(head)?.[1];
  const channel = root === 'rss' ? '</channel>' : '';
  const tail = `${channel}</${root ?? ''}>`;
  const blocks = starts
    .slice(0, maxItems)
    .map((start) => blockAt(xml, start))
    .filter((block) => block !== undefined);
  return { documents: blocks.map((block) => head + block + tail) };
}
