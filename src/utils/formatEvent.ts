import rPeople from "../data/people.json";
import type { Person } from "../types/people";
import type { ReferenceList } from "../types/references";
import { applyReferences, escapeHtml } from "./references";

const FENCED_CODE_PATTERN =
  /```(?:([a-zA-Z0-9_+-]+)[ \t]*\n|\n)?([\s\S]*?)```/g;

const INLINE_TOKEN_PATTERN =
  /``([^`\n]+)``|`([^`\n]+)`|!\[([^\]]*)\]\(((?:https?:\/\/|\/)[^\s)]+)\)|\[([^\]]+)\]\(((?:https?:\/\/|\/)[^\s)]+)\)|<(https?:\/\/[^\s<>()]+)>|\\?<(a?):([a-zA-Z0-9_]+):(\d+)>|<@!?(\d+)>|<@&(\d+)>|<#(\d+)>|<t:(\d+)(?::([tTdDfFR]))?>|\\([\\`*_{}[\]()~<>])|(https?:\/\/[^\s<>()]+)|(?<![\p{L}\p{N}_.+-])@(everyone|here)(?![\p{L}\p{N}_.-])|\*\*([^\s*\n][^\n]*?)\*\*(?!\*)|~~([^\s~\n][^\n]*?)~~|__([^\s_\n][^\n]*?)__|\*([^\s*\n](?:[^\n]*?[^\s*\n])?)\*|(?<![\p{L}\p{N}_])_([^\s_\n](?:[^\n]*?[^\s_\n])?)_(?![\p{L}\p{N}_])/gu;

const discordUsers = new Map<string, { name: string; slug: string }>();

for (const person of rPeople as Person[]) {
  for (const discord of person.socials?.discord ?? []) {
    discordUsers.set(String(discord.id), {
      name: person.name,
      slug: person.slug,
    });
  }
}

function renderLink(href: string, labelHtml: string): string {
  const isExternal = /^https?:\/\//.test(href);
  const attrs = isExternal
    ? ` target="_blank" rel="noopener noreferrer"`
    : "";
  return `<a href="${escapeHtml(href)}"${attrs}>${labelHtml}</a>`;
}

function renderMedia(src: string, alt: string): string {
  if (/\.(?:mp4|webm|mov)(?:[?#]|$)/i.test(src)) {
    const labelAttr = alt ? ` aria-label="${escapeHtml(alt)}"` : "";
    return `<video class="event-img" src="${escapeHtml(src)}"${labelAttr} controls preload="metadata"></video>`;
  }
  return `<img class="event-img" src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" loading="lazy" />`;
}

function renderUserMention(id: string, allowLinks: boolean): string {
  const person = discordUsers.get(id);
  if (person) {
    if (allowLinks) {
      return `<a class="mention" href="/people/${escapeHtml(person.slug)}">@${escapeHtml(person.name)}</a>`;
    }
    return `<span class="mention">@${escapeHtml(person.name)}</span>`;
  }
  return `<span class="mention" title="Discord user ${escapeHtml(id)}">@${escapeHtml(id)}</span>`;
}

function renderRoleMention(id: string): string {
  return `<span class="mention" title="Discord role ${escapeHtml(id)}">@role</span>`;
}

function renderChannelMention(id: string): string {
  return `<span class="mention" title="Discord channel ${escapeHtml(id)}">#channel</span>`;
}

function renderDiscordTimestamp(unixSeconds: string, style?: string): string {
  const ts = Number.parseInt(unixSeconds, 10);
  if (Number.isNaN(ts)) {
    return escapeHtml(`<t:${unixSeconds}${style ? `:${style}` : ""}>`);
  }
  const date = new Date(ts * 1000);
  const formatted =
    style === "d" || style === "D"
      ? date.toISOString().slice(0, 10)
      : style === "t" || style === "T"
        ? `${date.toISOString().slice(11, 16)} UTC`
        : `${date.toISOString().replace("T", " ").slice(0, 16)} UTC`;
  return `<span class="short-code" title="${escapeHtml(date.toISOString())}">${escapeHtml(formatted)}</span>`;
}

function formatInline(
  text: string,
  references?: ReferenceList,
  allowLinks = true,
): string {
  let result = "";
  let lastIndex = 0;

  const pattern = new RegExp(INLINE_TOKEN_PATTERN.source, INLINE_TOKEN_PATTERN.flags);

  for (const match of text.matchAll(pattern)) {
    const index = match.index ?? 0;
    if (index > lastIndex) {
      const plain = text.slice(lastIndex, index);
      result += allowLinks ? applyReferences(plain, references) : escapeHtml(plain);
    }

    const [
      full,
      doubleCodeText,
      codeText,
      imgAlt,
      imgUrl,
      mdLabel,
      mdUrl,
      angleUrl,
      _emojiAnimated,
      emojiName,
      _emojiId,
      userMentionId,
      roleMentionId,
      channelMentionId,
      timestampSec,
      timestampStyle,
      escapedChar,
      rawUrl,
      broadcastMention,
      boldText,
      strikeText,
      underlineText,
      italicAsteriskText,
      italicUnderscoreText,
    ] = match;

    if (doubleCodeText !== undefined) {
      result += `<span class="short-code">${escapeHtml(doubleCodeText)}</span>`;
    } else if (codeText !== undefined) {
      result += `<span class="short-code">${escapeHtml(codeText)}</span>`;
    } else if (imgUrl !== undefined) {
      result += renderMedia(imgUrl, imgAlt ?? "");
    } else if (mdLabel !== undefined && mdUrl !== undefined) {
      const labelHtml = formatInline(mdLabel, undefined, false);
      result += allowLinks ? renderLink(mdUrl, labelHtml) : labelHtml;
    } else if (angleUrl !== undefined) {
      result += allowLinks
        ? renderLink(angleUrl, escapeHtml(angleUrl))
        : escapeHtml(angleUrl);
    } else if (emojiName !== undefined) {
      result += `:${escapeHtml(emojiName)}:`;
    } else if (userMentionId !== undefined) {
      result += renderUserMention(userMentionId, allowLinks);
    } else if (roleMentionId !== undefined) {
      result += renderRoleMention(roleMentionId);
    } else if (channelMentionId !== undefined) {
      result += renderChannelMention(channelMentionId);
    } else if (timestampSec !== undefined) {
      result += renderDiscordTimestamp(timestampSec, timestampStyle);
    } else if (escapedChar !== undefined) {
      result += escapeHtml(escapedChar);
    } else if (rawUrl !== undefined) {
      let cleanUrl = rawUrl;
      let trailing = "";
      while (/[.,;:!?]$/.test(cleanUrl)) {
        trailing = cleanUrl.slice(-1) + trailing;
        cleanUrl = cleanUrl.slice(0, -1);
      }
      result +=
        (allowLinks
          ? renderLink(cleanUrl, escapeHtml(cleanUrl))
          : escapeHtml(cleanUrl)) + escapeHtml(trailing);
    } else if (broadcastMention !== undefined) {
      result += `<span class="mention">@${escapeHtml(broadcastMention)}</span>`;
    } else if (boldText !== undefined) {
      result += `<strong>${formatInline(boldText, references, allowLinks)}</strong>`;
    } else if (strikeText !== undefined) {
      result += `<del>${formatInline(strikeText, references, allowLinks)}</del>`;
    } else if (underlineText !== undefined) {
      result += `<u>${formatInline(underlineText, references, allowLinks)}</u>`;
    } else if (italicAsteriskText !== undefined) {
      result += `<em>${formatInline(italicAsteriskText, references, allowLinks)}</em>`;
    } else if (italicUnderscoreText !== undefined) {
      result += `<em>${formatInline(italicUnderscoreText, references, allowLinks)}</em>`;
    }

    lastIndex = index + full.length;
  }

  if (lastIndex < text.length) {
    const tail = text.slice(lastIndex);
    result += allowLinks ? applyReferences(tail, references) : escapeHtml(tail);
  }

  return result;
}

type OutputNode =
  | { type: "block"; html: string }
  | { type: "line"; html: string }
  | { type: "blank" };

function parseLinesToNodes(
  segment: string,
  references?: ReferenceList,
): OutputNode[] {
  const lines = segment.split("\n");
  const nodes: OutputNode[] = [];
  const listStack: Array<{ tag: "ul" | "ol"; indent: number; hasOpenLi: boolean }> = [];
  let listBuffer = "";

  const flushLists = () => {
    if (!listStack.length) return;
    while (listStack.length > 0) {
      const top = listStack.pop()!;
      if (top.hasOpenLi) listBuffer += "</li>";
      listBuffer += `</${top.tag}>`;
    }
    nodes.push({ type: "block", html: listBuffer });
    listBuffer = "";
  };

  for (const line of lines) {
    const headingMatch = line.match(/^(#{1,6})[ \t]+(.+)$/);
    if (headingMatch) {
      flushLists();
      const level = headingMatch[1].length;
      const tag = level <= 2 ? "h4" : level === 3 ? "h5" : "h6";
      nodes.push({
        type: "block",
        html: `<${tag} class="event-heading event-heading-${level}">${formatInline(headingMatch[2], references)}</${tag}>`,
      });
      continue;
    }

    const ulMatch = line.match(/^([ \t]*)[-*][ \t]+(.+)$/);
    const olMatch = ulMatch ? null : line.match(/^([ \t]*)\d+\.[ \t]+(.+)$/);
    const listMatch = ulMatch ?? olMatch;
    if (listMatch) {
      const indent = listMatch[1].replaceAll("\t", "  ").length;
      const tag: "ul" | "ol" = ulMatch ? "ul" : "ol";
      const content = listMatch[2];

      while (
        listStack.length > 0 &&
        (indent < listStack[listStack.length - 1].indent ||
          (indent === listStack[listStack.length - 1].indent &&
            tag !== listStack[listStack.length - 1].tag))
      ) {
        const top = listStack.pop()!;
        if (top.hasOpenLi) listBuffer += "</li>";
        listBuffer += `</${top.tag}>`;
      }

      if (
        listStack.length === 0 ||
        indent > listStack[listStack.length - 1].indent
      ) {
        listStack.push({ tag, indent, hasOpenLi: false });
        listBuffer += `<${tag} class="event-list">`;
      } else {
        const top = listStack[listStack.length - 1];
        if (top.hasOpenLi) {
          listBuffer += "</li>";
        }
      }

      listBuffer += `<li>${formatInline(content, references)}`;
      listStack[listStack.length - 1].hasOpenLi = true;
      continue;
    }

    flushLists();

    if (line === "") {
      nodes.push({ type: "blank" });
    } else {
      nodes.push({ type: "line", html: formatInline(line, references) });
    }
  }

  flushLists();
  return nodes;
}

export function formatEventText(
  text: string,
  references?: ReferenceList,
): string {
  const normalized = text.replaceAll("\r\n", "\n");
  const nodes: OutputNode[] = [];
  let lastIndex = 0;

  const codePattern = new RegExp(FENCED_CODE_PATTERN.source, FENCED_CODE_PATTERN.flags);

  for (const match of normalized.matchAll(codePattern)) {
    const index = match.index ?? 0;
    const [full, blockLang, blockCode] = match;

    if (index > lastIndex) {
      let segment = normalized.slice(lastIndex, index);
      if (lastIndex > 0 && segment.startsWith("\n")) {
        segment = segment.slice(1);
      }
      if (segment.endsWith("\n")) {
        segment = segment.slice(0, -1);
      }
      if (segment) {
        nodes.push(...parseLinesToNodes(segment, references));
      }
    }

    const langAttr = blockLang ? ` data-lang="${escapeHtml(blockLang)}"` : "";
    const code = blockCode.replace(/\n$/, "");
    nodes.push({
      type: "block",
      html: `<pre class="code-block"${langAttr}><code>${escapeHtml(code)}</code></pre>`,
    });

    lastIndex = index + full.length;
  }

  if (lastIndex < normalized.length) {
    let segment = normalized.slice(lastIndex);
    if (lastIndex > 0 && segment.startsWith("\n")) {
      segment = segment.slice(1);
    }
    if (segment) {
      nodes.push(...parseLinesToNodes(segment, references));
    }
  }

  let result = "";
  let pendingBlanks = 0;
  let prevType: "none" | "block" | "line" = "none";

  for (const node of nodes) {
    if (node.type === "blank") {
      pendingBlanks += 1;
      continue;
    }

    if (node.type === "line" && prevType === "line") {
      result += "<br />".repeat(1 + pendingBlanks);
    }

    result += node.html;
    pendingBlanks = 0;
    prevType = node.type;
  }

  return result;
}
