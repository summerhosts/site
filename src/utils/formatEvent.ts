import type { ReferenceList } from "../types/references";
import { applyReferences, escapeHtml } from "./references";

const TOKEN_PATTERN =
  /`([^`]+)`|!\[([^\]]*)\]\(((?:https?:\/\/|\/)[^\s)]+)\)|\[([^\]]+)\]\(((?:https?:\/\/|\/)[^\s)]+)\)|(https?:\/\/[^\s<>()]+)/g;

function renderLink(href: string, label: string): string {
  const isExternal = /^https?:\/\//.test(href);
  const attrs = isExternal
    ? ` target="_blank" rel="noopener noreferrer"`
    : "";
  return `<a href="${escapeHtml(href)}"${attrs}>${escapeHtml(label)}</a>`;
}

function renderImage(src: string, alt: string): string {
  return `<img class="event-img" src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" loading="lazy" />`;
}

export function formatEventText(
  text: string,
  references?: ReferenceList,
): string {
  let result = "";
  let lastIndex = 0;

  for (const match of text.matchAll(TOKEN_PATTERN)) {
    const index = match.index ?? 0;
    if (index > lastIndex) {
      result += applyReferences(text.slice(lastIndex, index), references);
    }

    const [, codeText, imgAlt, imgUrl, mdLabel, mdUrl, rawUrl] = match;

    if (codeText !== undefined) {
      result += `<span class="short-code">${escapeHtml(codeText)}</span>`;
    } else if (imgUrl !== undefined) {
      result += renderImage(imgUrl, imgAlt ?? "");
    } else if (mdLabel !== undefined && mdUrl !== undefined) {
      result += renderLink(mdUrl, mdLabel);
    } else if (rawUrl !== undefined) {
      let cleanUrl = rawUrl;
      let trailing = "";
      while (/[.,;:!?]$/.test(cleanUrl)) {
        trailing = cleanUrl.slice(-1) + trailing;
        cleanUrl = cleanUrl.slice(0, -1);
      }
      result += renderLink(cleanUrl, cleanUrl) + escapeHtml(trailing);
    }

    lastIndex = index + match[0].length;
  }

  if (lastIndex < text.length) {
    result += applyReferences(text.slice(lastIndex), references);
  }

  return result.replaceAll("\r\n", "\n").replaceAll("\n", "<br />");
}
