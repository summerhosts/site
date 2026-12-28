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
- Host event pages are readable summaries, not raw archive dumps. Do not paste archive messages straight into `hosts.json`: give each event a descriptive title that explains what happened, keep the copy clear and concise, and cut irrelevant chatter so a reader can understand the main story without opening the archive. Never include single-word chat reactions (like Patrick's "D:" reaction) or raw chatter into `hosts.json`.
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
