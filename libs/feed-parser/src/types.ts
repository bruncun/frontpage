export type Feed = {
  title: string;
  siteUrl?: string;
  unsafeDescriptionHtml?: string;
};

export type Item = {
  id: string;
  /** Plain text. */
  title: string;
  link?: string;
  author?: string;
  /** ISO 8601 in UTC. */
  publishedAt?: string;
  /** HTML from the feed. Sanitize it before display. */
  unsafeSummaryHtml?: string;
  unsafeContentHtml?: string;
};

export type ErrorCode =
  'invalid-input' | 'unsupported-format' | 'malformed-xml' | 'external-entity';

export type ParseResult =
  | { ok: true; feed: Feed; items: Item[]; isPartial: boolean }
  | { ok: false; error: { code: ErrorCode; message: string } };
