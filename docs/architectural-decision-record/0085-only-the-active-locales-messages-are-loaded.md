---
status: proposed
---

# Only the active locale's messages are loaded

Paraglide compiles each message into one function with a branch per locale, so every locale's text went wherever the message was used, the entry included. With 14 languages (ADR-0057) and every library part's words (ADR-0059), the initial load grew to about 743 kB gzipped, and each new message added its text 14 times. ADR-0059 named loading only the active locale's messages as the way back down (#214).

**English in the code, other locales as data.** Paraglide still compiles the messages, as one physical module per message (`outputStructure: 'message-modules'` in `scripts/paraglide-options.ts`, the same in dev, build and tests). A small Vite plugin, `scripts/locale-split-plugin.ts`, rewrites each compiled message: it drops the 13 translated branches and asks `localeMessage(locale, key)` in `src/ui/locale-messages.ts` for the active locale's text, keeping the English text as the answer when there is none. Callers keep the same `m['…']()` API, and Paraglide still tree-shakes unused messages out of every chunk.

`src/ui/locale-messages.ts` loads each translated locale's `messages/<locale>.json` with `import.meta.glob`, so every locale is its own lazy chunk (`messages-<locale>-<hash>.js`, about 65–70 kB gzipped each). Placeholders (`{count}`) are filled the way Paraglide fills them. Messages are plain text with placeholders only; if the message format ever gains plurals or other selectors, this filling must grow with it, and `tests/unit/locale-loading.test.ts` checks every key in every locale against `messages/*.json`.

**When it loads.**
- At start-up, `src/main.ts` mounts the app once the remembered locale has loaded, so a returning learner never sees the interface flash from English into their language. If it can't load, the app starts in English and re-renders when it arrives. English needs no load at all. The wait is a promise, not a top-level `await`: a top-level `await` in the entry made Rolldown split the entry into about 60 module-preloaded chunks.
- Choosing a language in the selector or Settings loads it first and then switches, so the interface never shows two languages at once. A later choice made while an earlier one is loading wins.
- While a locale is loading, any message asked for in it answers in English.

**Learning content titles too.** The content index (`virtual:sparkbench-content`, #46) listed every item's title and summary in every language, also in the entry. It now carries English only. `scripts/content-plugin.ts` writes one more module per language (`virtual:sparkbench-content-locale/<lang>`), and `loadContentLanguage` in `src/learning/content/entries.ts` adds that language's titles and summaries to the index. `loadLocaleMessages` loads both together, so a language is switched to only once its messages and its content titles are both there.

The service worker precaches every locale's chunk with the rest of the app, so changing language works offline after the first visit.

**The budget.** `.size-limit.js` now measures every script, module preload and stylesheet `dist/index.html` loads, read from the built page, so a change that splits the entry can't hide code from the check. The initial load measures about 307 kB (with main's #220 in it), and its budget goes from 753 kB to 320 kB.

**The plugin fails loudly.** If a Paraglide upgrade changes the shape of its compiled messages, the plugin throws and the build fails, rather than shipping every locale in the entry again (`scripts/locale-split-plugin.test.ts`).
