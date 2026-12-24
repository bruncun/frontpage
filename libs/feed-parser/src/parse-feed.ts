import { parseFeed as readXml } from 'feedsmith';
import { z } from 'zod';
import { decode } from './decode.ts';
import { normalize, type Document } from './normalize.ts';
import { splitItems } from './salvage.ts';
import type { ErrorCode, ParseResult } from './types.ts';

const inputSchema = z.object({
  bytes: z.custom<Uint8Array>((value) => value instanceof Uint8Array),
  contentType: z.string().optional(),
  feedUrl: z.url({ protocol: /^https?$/ }),
});

export type ParseInput = z.input<typeof inputSchema>;

const messages: Record<ErrorCode, string> = {
  'invalid-input': 'The input is not valid. The feed URL must use http or https.',
  'unsupported-format': 'This is not an RSS or Atom feed.',
  'malformed-xml': 'The XML of this feed is broken. No item can be read.',
  'external-entity': 'This feed uses external XML entities. They are not permitted.',
};

const failure = (code: ErrorCode): ParseResult => ({
  ok: false,
  error: { code, message: messages[code] },
});

type Read = { document: Document } | { code: ErrorCode };

function errorCode(error: unknown): ErrorCode {
  if (!(error instanceof Error)) return 'malformed-xml';
  if (error.name === 'DetectError') return 'unsupported-format';
  const cause = error.cause instanceof Error ? error.cause.message : '';
  return cause.includes('External entities') ? 'external-entity' : 'malformed-xml';
}

function read(xml: string, feedUrl: string): Read {
  try {
    const parsed = readXml(xml);
    if (parsed.format === 'json') return { code: 'unsupported-format' };
    return { document: normalize(parsed, feedUrl) };
  } catch (error) {
    return { code: errorCode(error) };
  }
}

function salvage(xml: string, feedUrl: string): ParseResult {
  const parts = splitItems(xml)
    .documents.map((document) => read(document, feedUrl))
    .flatMap((part) => ('document' in part ? [part.document] : []));
  const [first] = parts;
  if (first === undefined) return failure('malformed-xml');
  return {
    ok: true,
    feed: first.feed,
    items: parts.flatMap((part) => part.items),
    isPartial: true,
  };
}

/** Pure: no network and no clock. It does not throw. */
export function parseFeed(input: ParseInput): ParseResult {
  const checked = inputSchema.safeParse(input);
  if (!checked.success) return failure('invalid-input');
  const { bytes, contentType, feedUrl } = checked.data;
  const xml = decode(bytes, contentType);
  const result = read(xml, feedUrl);
  if ('document' in result) return { ok: true, ...result.document, isPartial: false };
  return result.code === 'malformed-xml' ? salvage(xml, feedUrl) : failure(result.code);
}
