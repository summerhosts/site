import type { Events } from "../types/events";

export interface OutlineItem {
  id: string;
  label: string;
  children?: OutlineItem[];
}

export interface EventWithId {
  timestamp: string;
  event: Events[string];
  id?: string;
}

const RESERVED_IDS = new Set([
  "info",
  "description",
  "versions",
  "links",
  "socials",
  "accounts",
  "discord",
  "webpages",
  "events",
]);

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function sortEvents(events: Events) {
  return Object.entries(events).sort(([a], [b]) => {
    const numA = Number.parseInt(a, 10);
    const numB = Number.parseInt(b, 10);
    if (Number.isNaN(numA) || Number.isNaN(numB)) return a.localeCompare(b);
    return numA - numB;
  });
}

export function prepareEventsWithIds(events: Events): EventWithId[] {
  const usedIds = new Set<string>(RESERVED_IDS);

  return sortEvents(events).map(([timestamp, event]) => {
    if (!event.title) {
      return { timestamp, event };
    }

    const base = slugifyHeading(event.title) || `event-${timestamp}`;
    let candidate = base;
    let suffix = 2;
    while (usedIds.has(candidate)) {
      candidate = `${base}-${suffix}`;
      suffix += 1;
    }
    usedIds.add(candidate);

    return { timestamp, event, id: candidate };
  });
}

export function getEventOutlineItems(events?: Events): OutlineItem[] {
  if (!events) return [];
  return prepareEventsWithIds(events)
    .filter(
      (item): item is EventWithId & { id: string } =>
        Boolean(item.id && item.event.title),
    )
    .map((item) => ({
      id: item.id,
      label: item.event.title!,
    }));
}
