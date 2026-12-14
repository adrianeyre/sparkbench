# The language switches in place, and numbers are formatted with Intl

Paraglide's `getLocale()` is pointed at a Svelte state (`src/ui/locale.svelte.ts`), so every `m.*()` call and every formatted number in a template re-renders when the language changes (#122). The page doesn't reload, so the Bench, the Run and the Instruments carry on. The choice is still remembered in localStorage. Learning content is loaded per language, so the learning sections and the Challenge panel are re-created on a switch.

Numbers, decimals and SI-prefixed values are formatted with `Intl.NumberFormat` for the active language (`src/ui/number-format.ts`), so 1.5 kΩ reads `1,5 kΩ` in German. Unit symbols and SI prefixes are never translated. Every formatter takes an optional locale, so it can be tested without the app. Numbers in Lesson maths are written with a full stop in content, and shown with the reader's decimal separator.

French (ADR-0051) uses the same formatters: `1,5 kΩ`, with a narrow no-break space between thousands.
