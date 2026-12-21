const ALLOWED_TAGS = new Set(["p", "br", "strong", "em", "b", "i", "h2", "h3", "ul", "ol", "li", "a"]);

export function looksLikeHtml(value: string) {
  return /<\/?[a-z][\s\S]*>/i.test(value);
}

export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function plainTextToHtml(value: string) {
  if (!value.trim()) return "<p></p>";
  if (looksLikeHtml(value)) return sanitizeHtml(value);
  return value
    .split(/\n{2,}/)
    .map((block) => `<p>${escapeHtml(block).replace(/\n/g, "<br />")}</p>`)
    .join("");
}

export function sanitizeHtml(value: string) {
  return value.replace(/<\/?([a-z0-9]+)([^>]*)>/gi, (full, rawTag: string, attrs: string) => {
    const tag = rawTag.toLowerCase();
    if (!ALLOWED_TAGS.has(tag)) return "";
    if (tag === "br") return "<br />";
    if (full.startsWith("</")) return `</${tag}>`;
    if (tag === "a") {
      const hrefMatch = attrs.match(/href\s*=\s*("([^"]*)"|'([^']*)')/i);
      const href = (hrefMatch?.[2] || hrefMatch?.[3] || "").trim();
      if (!/^https?:\/\//i.test(href) && !href.startsWith("/")) return "<a>";
      return `<a href="${escapeHtml(href)}" rel="noreferrer">`;
    }
    return `<${tag}>`;
  });
}

export function sanitizeRichText(value: string | null) {
  if (!value) return null;
  if (!looksLikeHtml(value)) return value;
  const html = sanitizeHtml(value);
  return stripHtml(html) ? html : null;
}

export function stripHtml(value: string | null | undefined) {
  if (!value) return "";
  return value.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}
