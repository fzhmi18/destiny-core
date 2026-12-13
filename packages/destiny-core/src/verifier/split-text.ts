/** Split prose only outside node IDs and JSON strings in the Fact DSL. */
export function splitClaimText(text: string): readonly string[] {
  const sentences = splitOutsideDsl(text, /[\n。!?！？]/u);
  return sentences.flatMap((sentence) =>
    /如果|假如|假设|倘若|若|可能|或许|也许|那么|则/u.test(sentence)
      ? [sentence]
      : splitOutsideDsl(sentence, /[，；]/u),
  );
}

function splitOutsideDsl(text: string, delimiter: RegExp): string[] {
  const parts: string[] = [];
  let buffer = '',
    bracketDepth = 0,
    quoted = false,
    escaped = false;
  for (const char of text) {
    if (!quoted && bracketDepth === 0 && delimiter.test(char)) {
      parts.push(buffer);
      buffer = '';
      continue;
    }
    buffer += char;
    if (escaped) {
      escaped = false;
      continue;
    }
    if (quoted && char === '\\') {
      escaped = true;
      continue;
    }
    if (char === '"') quoted = !quoted;
    if (quoted) continue;
    if (char === '[') bracketDepth++;
    if (char === ']') bracketDepth = Math.max(0, bracketDepth - 1);
  }
  parts.push(buffer);
  return parts;
}
