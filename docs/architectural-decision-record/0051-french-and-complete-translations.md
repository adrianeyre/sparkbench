# French joins English and German, and every language must be complete

Sparkbench's interface was in English and German. German had grown out of step with English: about 380 of 1,400 messages were missing, so newer parts of the app (the Oscilloscope, Templates, Saves, the Daily challenge and more) showed English in the middle of a German page. Paraglide fills a missing message with the base locale without warning, so nothing caught the gap.

French is now the third language, and German is complete:

- `messages/fr.json` translates every message. It uses **tu**, matching the informal **du** of the German, and keeps one term for each thing on the Bench (Établi, Composant, Fil, Trou, Broche, Plaque d'essai, Exécution, Défaut…). Unit symbols and SI prefixes are not translated, as in ADR-0033.
- `messages/de.json` now has every message too.
- The footer policies (ADR-0039) have a French version (`src/ui/footer/legal/*.fr.md`). The accessibility statement lists all three languages.
- Numbers follow French conventions through `Intl.NumberFormat` (ADR-0033) with no code change: `1,5 kΩ`, and a narrow no-break space between thousands (`1 234,5`).
- `SITE.languages` and `SITE.alternateLocales` in `src/site.ts` list the languages for search engines (`inLanguage`, `og:locale:alternate`).

**Every shipped language must have every message.** `tests/unit/i18n.test.ts` fails if any `messages/<locale>.json` is missing a key that English has, has a key English doesn't, or drops a `{placeholder}`. It also checks that `SITE.languages` matches the Paraglide locales, and `tests/unit/footer-documents.test.ts` already requires the four footer policies in every language. A change that adds or edits English text therefore carries its German and French in the same pull request. The English fallback stays as a safety net at run time, but it is no longer how a gap goes unnoticed.

Learning content (Lessons, Missions, Quizzes, Templates, Badges and the Challenge deck) stays English-only, as German already was. ADR-0018's per-language Markdown means `fr.md` and `de.md` files can be added beside each `en.md` later without touching circuit data. Translating that content is a separate piece of work, with its own completeness check when it comes.
