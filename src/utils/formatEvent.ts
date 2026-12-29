import type { ReferenceList } from "../types/references";
import { applyReferences, escapeHtml } from "./references";

const TOKEN_PATTERN =
  /```(?:([a-zA-Z0-9_+-]+)[ \t]*\n|\n)?([\s\S]*?)```|``([^`]+)``|`([^`]+)`|!\[([^\]]*)\]\(((?:https?:\/\/|\/)[^\s)]+)\)|\[([^\]]+)\]\(((?:https?:\/\/|\/)[^\s)]+)\)|(https?:\/\/[^\s<>()]+)/g;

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
  const normalized = text.replaceAll("\r\n", "\n");
  let result = "";
  let lastIndex = 0;
  let prevWasBlock = false;

  const appendPlain = (segment: string, beforeBlock = false) => {
    let chunk = segment;
    if (prevWasBlock && chunk.startsWith("\n")) {
      chunk = chunk.slice(1);
    }
    if (beforeBlock && chunk.endsWith("\n")) {
      chunk = chunk.slice(0, -1);
    }
    if (chunk) {
      result += applyReferences(chunk, references).replaceAll("\n", "<br />");
    }
  };

  for (const match of normalized.matchAll(TOKEN_PATTERN)) {
    const index = match.index ?? 0;
    const [
      full,
      blockLang,
      blockCode,
      doubleCodeText,
      codeText,
      imgAlt,
      imgUrl,
      mdLabel,
      mdUrl,
      rawUrl,
    ] = match;
    const isBlock = blockCode !== undefined;

    if (index > lastIndex) {
      appendPlain(normalized.slice(lastIndex, index), isBlock);
    }

    if (blockCode !== undefined) {
      const langAttr = blockLang ? ` data-lang="${escapeHtml(blockLang)}"` : "";
      const code = blockCode.replace(/\n$/, "");
      result += `<pre class="code-block"${langAttr}><code>${escapeHtml(code)}</code></pre>`;
    } else if (doubleCodeText !== undefined) {
      result += `<span class="short-code">${escapeHtml(doubleCodeText)}</span>`;
    } else if (codeText !== undefined) {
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

    prevWasBlock = isBlock;
    lastIndex = index + full.length;
  }

  if (lastIndex < normalized.length) {
    appendPlain(normalized.slice(lastIndex));
  }

  return result;
}
