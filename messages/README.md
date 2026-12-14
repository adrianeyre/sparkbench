# UI messages

All user-facing interface text lives here as [Paraglide JS](https://inlang.com/m/gerre34r/library-inlang-paraglideJs) message files ([ADR-0018](../docs/architectural-decision-record/0018-paraglide-and-content-format.md)). Lessons and missions use a separate content format (see #46).

- `en.json` is the base locale.
- Paraglide compiles the files into `src/paraglide/` (generated, not committed) when you run `pnpm dev`, `pnpm build`, `pnpm test` or `pnpm messages`.
- Only English is compiled into the app's code. Every other locale's file is loaded on demand, as its own chunk, when that language is chosen (ADR-0085), so a new message no longer adds its text 14 times to the initial load.
- Use messages in code as `m['area.screen.element']()`, importing `m` from `src/paraglide/messages.js`.
- Never write user-facing text straight into a `.svelte` file. `tests/unit/ui-strings.test.ts` fails if you do.

## Key naming

Keys are `area.screen.element`, all lowerCamelCase segments separated by dots:

- **area**: the part of the app, for example `app`, `bench`, `drawer`, `panel`, `component`, `pin`.
- **screen**: the screen or feature within it, for example `nav`, `camera`, `status`.
- **element**: the specific string, for example `label`, `title`, `placeholder`.

Examples: `app.nav.lessons`, `bench.camera.top`, `component.resistor.name`.

Placeholders use braces: `"bench.debug.fps": "FPS: {fps}"`, called as `m['bench.debug.fps']({ fps: 60 })`.

## Adding a locale

The shipped languages are English (`en`), Welsh (`cy`), Danish (`da`), German (`de`), Spanish (`es`), French (`fr`), Indonesian (`id`), Italian (`it`), Norwegian Bokmål (`nb`), Dutch (`nl`), Polish (`pl`), Brazilian Portuguese (`pt-BR`), Swedish (`sv`) and Turkish (`tr`) (ADR-0057).

1. Copy `en.json` to `<locale>.json`, for example `fi.json` for Finnish, and translate every value. Leave the keys and `{placeholders}` as they are.
2. Run `pnpm dev` (or `pnpm messages`). The locale list in `project.inlang/settings.json` is updated from the files in this folder, so no code change is needed.
3. The language selector lists the new locale by its own name (for example "Suomi").

Every language must have every key (ADR-0051): `tests/unit/i18n.test.ts` fails if a key or placeholder is missing, so a new English message needs its translation in every language in the same change. Also add the locale to `SITE.languages` and `SITE.alternateLocales` in `src/site.ts`, and translate the footer policies in `src/ui/footer/legal/`. At run time a missing key would still fall back to English.
