import { looksLikeHtml, sanitizeHtml } from "@/lib/sanitize-html";

export default function RichContent({
  value,
  className = "",
}: {
  value?: string | null;
  className?: string;
}) {
  if (!value) return null;
  if (looksLikeHtml(value)) {
    return <div className={`rich-content ${className}`} dangerouslySetInnerHTML={{ __html: sanitizeHtml(value) }} />;
  }
  return <div className={`whitespace-pre-line ${className}`}>{value}</div>;
}
