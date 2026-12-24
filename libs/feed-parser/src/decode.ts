const fromByteOrderMark = ([a, b, c]: Uint8Array): string | undefined => {
  if (a === 0xef && b === 0xbb && c === 0xbf) return 'utf-8';
  if (a === 0xff && b === 0xfe) return 'utf-16le';
  if (a === 0xfe && b === 0xff) return 'utf-16be';
  return undefined;
};

const fromContentType = (contentType = '') => /charset\s*=\s*"?([\w.:-]+)/i.exec(contentType)?.[1];

const fromDeclaration = (bytes: Uint8Array) => {
  const head = new TextDecoder('latin1').decode(bytes.subarray(0, 200));
  return /^<\?xml[^>]*?encoding\s*=\s*["']([\w.:-]+)/i.exec(head)?.[1];
};

function createDecoder(label: string): TextDecoder | undefined {
  try {
    return new TextDecoder(label);
  } catch {
    return undefined;
  }
}

/** Order: byte order mark, Content-Type, XML declaration, UTF-8. Unknown labels are skipped. */
export function decode(bytes: Uint8Array, contentType?: string): string {
  const labels = [fromByteOrderMark(bytes), fromContentType(contentType), fromDeclaration(bytes)];
  for (const label of labels) {
    const decoder = label === undefined ? undefined : createDecoder(label);
    if (decoder !== undefined) return decoder.decode(bytes);
  }
  return new TextDecoder().decode(bytes);
}
