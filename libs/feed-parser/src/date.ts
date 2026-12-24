/** Zone names that `Date.parse` does not know. */
const offsets: Record<string, string> = { BST: '+0100', CET: '+0100', CEST: '+0200' };

const isoWithoutZone = /^(\d{4}-\d{2}-\d{2})[ t](\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?)$/i;
const numericZone = /\d{2}:\d{2}(?::\d{2})? ?(?:z|[+-]\d{2}:?\d{2})$/i;
const namedZone = /\b(?:gmt|utc?|[cemp][ds]t)$/i;
const hasYear = /\d{4}|\d{1,2} [a-z]{3} \d{2}\b/i;

/** A date without a time zone is read as UTC, so the result does not depend on the server. */
function withZone(text: string): string {
  const iso = isoWithoutZone.exec(text);
  if (iso !== null) return `${String(iso[1])}T${String(iso[2])}Z`;
  if (/^\d{4}-\d{2}-\d{2}/.test(text) || numericZone.test(text) || namedZone.test(text))
    return text;
  return `${text} UTC`;
}

export function parseDate(raw: string | undefined): string | undefined {
  if (raw === undefined || !hasYear.test(raw)) return undefined;
  const text = raw
    .trim()
    .replaceAll(/\s+/g, ' ')
    .replace(/\b(?:BST|CET|CEST)$/, (zone) => offsets[zone] ?? zone);
  const time = Date.parse(withZone(text));
  return Number.isNaN(time) ? undefined : new Date(time).toISOString();
}
