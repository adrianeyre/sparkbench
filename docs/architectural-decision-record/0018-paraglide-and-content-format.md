# Paraglide for UI strings; learning content as per-language Markdown plus language-neutral JSON

UI strings use Paraglide JS, a compile-time i18n library that bundles only the strings each screen uses. Lessons, missions and quizzes are split into two parts. Words go in per-language Markdown. Circuits, steps, checks and quiz answers go in language-neutral JSON that the Markdown refers to by id. Translators then never touch circuit data, and a translation can't break a mission. English only at launch, but the structure is in place from Phase 0.

German was added later (ADR-0033 covers switching between languages), and French with ADR-0051, which also requires every language to have every UI message.
