import type { ReferenceList } from "../types/references";

export function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function applyReferences(
  text: string,
  references?: ReferenceList,
): string {
  const escaped = escapeHtml(text);
  if (!references) return escaped;

  const keys = Object.keys(references).sort((a, b) => b.length - a.length);
  if (!keys.length) return escaped;

  const lookup = Object.fromEntries(
    Object.entries(references).map(([k, v]) => [k.toLowerCase(), v]),
  );

  const pattern = new RegExp(`\\b(${keys.map(escapeRegExp).join("|")})\\b`, "gi");

  return escaped.replace(pattern, (match) => {
    const reference = lookup[match.toLowerCase()];
    if (!reference) return match;
    return `<a href="${escapeHtml(reference.pageURL)}">${match}</a>`;
  });
}
