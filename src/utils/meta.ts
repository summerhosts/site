export function toMetaDescription(text: string, maxLength = 200): string {
  const plain = text
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]+\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/``([^`]+)``|`([^`]+)`/g, "$1$2")
    .replace(/\s+/g, " ")
    .trim();

  if (plain.length <= maxLength) {
    return plain;
  }

  const truncated = plain.slice(0, maxLength - 3);
  const lastSpace = truncated.lastIndexOf(" ");
  const cutoff = lastSpace > maxLength * 0.6 ? lastSpace : truncated.length;
  return `${truncated.slice(0, cutoff).trimEnd()}...`;
}
