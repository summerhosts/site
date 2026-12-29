import rPeople from "../data/people.json";
import type { Person } from "../types/people";

const discordNames = new Map<string, string>();

for (const person of rPeople as Person[]) {
  for (const discord of person.socials?.discord ?? []) {
    discordNames.set(String(discord.id), person.name);
  }
}

export function toMetaDescription(text: string, maxLength = 200): string {
  const plain = text
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]+\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/<(https?:\/\/[^\s>]+)>/g, "$1")
    .replace(/\\?<a?:([a-zA-Z0-9_]+):\d+>/g, ":$1:")
    .replace(/<@!?(\d+)>/g, (_, id: string) => `@${discordNames.get(id) ?? id}`)
    .replace(/<@&\d+>/g, "@role")
    .replace(/<#\d+>/g, "#channel")
    .replace(/``([^`]+)``|`([^`]+)`/g, "$1$2")
    .replace(/^#{1,6}[ \t]+/gm, "")
    .replace(/\*\*([^*\n]+)\*\*|~~([^~\n]+)~~|__([^_\n]+)__|\*([^*\n]+)\*/g, "$1$2$3$4")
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
