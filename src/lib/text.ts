/**
 * Long-form copy is stored as plain text: blocks separated by a blank line.
 * A short single-line block without a full stop renders as a heading.
 */
export type Block = { type: "h" | "p"; text: string };

export function blocks(text: string): Block[] {
  return text
    .replace(/\r\n/g, "\n")
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean)
    .map((b) => (!b.includes("\n") && b.length <= 60 && !/[.!?:;]$/.test(b) ? { type: "h", text: b } : { type: "p", text: b }));
}

/** Convert WordPress/WooCommerce HTML to plain text blocks. All markup (and so any links) is dropped. */
export function htmlToText(html: string): string {
  const decoded = html
    .replace(/\[\/?[a-z_]+[^\]]*\]/gi, "") // shortcodes ([vc_row …])
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|h[1-6]|li|ul|ol|tr)>/gi, "\n\n")
    .replace(/<li[^>]*>/gi, "• ")
    .replace(/<[^>]+>/g, "");
  return decodeEntities(decoded)
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function decodeEntities(s: string): string {
  const named: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—", hellip: "…", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", euro: "€", eacute: "é", euml: "ë", iuml: "ï", oacute: "ó", aacute: "á", uacute: "ú", iacute: "í", ntilde: "ñ" };
  return s
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n: string) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n: string) => named[n.toLowerCase()] ?? m)
    .replace(/[″“”]/g, '"');
}

export function lines(text: string): string[] {
  return text.split("\n").map((l) => l.trim()).filter(Boolean);
}
