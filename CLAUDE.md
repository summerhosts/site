## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Site Guidelines

- Keep the current minimal look and casual, direct copy style. No em dashes, no marketing or filler text, no emojis, and no extra visual fluff.
- Use only the CSS variables defined in `src/styles/global.css` (`--primary-color`, `--secondary-color`, `--tertiary-color`, `--background-color`) and `color-mix(...)` derivatives so the palette stays changeable in one place. Runtime libraries like Mermaid should read those computed variables from `:root` instead of hardcoding hex colors.
- Store Discord snowflake IDs as strings in JSON data, TypeScript types, and JSON schemas to avoid JS number precision loss.
- Reuse shared components (`LinksList`, `EventsList`, `EventItem`, `DateTime`) and keep `src/data/schemas/` in sync with `src/types/`.
- Differentiate curated summaries from verbatim archive quotes in event data: when an event describes what happened in editorial prose rather than quoting raw Discord messages directly, set `"summary": true` (or provide `summary` as a string when pairing a summary with a quote). This renders the entry as narrative prose with attribution rather than a chat blockquote.
- Host event pages in `hosts.json` are curated timelines of notable events, not 1:1 raw Discord archive dumps:
  - Only add events for meaningful milestones (launches, outages, migrations, policy/pricing changes, shutdowns, or notable incidents). Merge related follow-up messages into one clear event instead of creating a separate entry for every message.
  - Never include chat reactions, greetings, inside jokes, random GIFs/phrases, or off-topic staff banter (e.g. "D:", "Hi", "obviously", emoji-only replies, or one-off joke threads).
  - Summarize what happened concisely with a descriptive `title`; do not paste raw archive logs straight into `hosts.json` or invent literal titles for filler messages (like "Patrick sad reaction").
- Commit changes when done.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
