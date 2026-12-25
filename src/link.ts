// Share links keep all state in the URL hash (never sent to the server): base64url-encoded JSON.

export const LIMITS = { minItems: 2, maxItems: 40, itemLen: 60, titleLen: 80, nameLen: 24 };

export interface Payload {
  t: string; // list title
  r: string[]; // sender's ranking, best first
  n?: string; // sender's name
  c?: string[]; // second person's ranking (compare links)
  m?: string; // second person's name
}

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(code: string): string {
  const bin = atob(code.replace(/-/g, '+').replace(/_/g, '/'));
  return new TextDecoder().decode(Uint8Array.from(bin, (ch) => ch.charCodeAt(0)));
}

export function encode(p: Payload): string {
  return toBase64Url(JSON.stringify(p));
}

const isStr = (v: unknown, max: number): v is string => typeof v === 'string' && v.trim().length > 0 && v.length <= max;

function isRanking(v: unknown): v is string[] {
  return (
    Array.isArray(v) &&
    v.length >= LIMITS.minItems &&
    v.length <= LIMITS.maxItems &&
    v.every((x) => isStr(x, LIMITS.itemLen)) &&
    new Set(v).size === v.length
  );
}

/** Untrusted input: returns null unless the payload is well-formed. */
export function decode(code: string): Payload | null {
  try {
    const p: unknown = JSON.parse(fromBase64Url(code));
    if (typeof p !== 'object' || p === null) return null;
    const { t, r, n, c, m } = p as Record<string, unknown>;
    if (!isStr(t, LIMITS.titleLen) || !isRanking(r)) return null;
    const out: Payload = { t, r };
    if (isStr(n, LIMITS.nameLen)) out.n = n;
    if (c !== undefined) {
      if (!isRanking(c) || c.length !== r.length || !c.every((x) => r.includes(x))) return null;
      out.c = c;
      if (isStr(m, LIMITS.nameLen)) out.m = m;
    }
    return out;
  } catch {
    return null;
  }
}
