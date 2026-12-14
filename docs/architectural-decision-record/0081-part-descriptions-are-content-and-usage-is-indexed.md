---
status: proposed
---

# Part descriptions are learning content, and the content index lists the parts each item uses

Each part in the parts drawer now has a **?** under its favourite star (boards have one too). It opens a dialog with:

- a large render of the part, drawn by the same thumbnail renderer the drawer uses, just bigger;
- the part's name and its one-line drawer description;
- a few short paragraphs on what the part is;
- its typical use and key facts (pins, maximum voltage and current), which already exist for the Library datasheets (#79);
- tabs for the Templates, Lessons and Quizzes that use it, each with a button to open it.

Two choices needed recording.

**The longer descriptions are learning content, not UI messages.** Each part's text lives in `content/parts/<definition id>/<language>.md` under a single `## about` section. It uses the same per-language Markdown and English fallback as Lessons and Templates (ADR-0018). ADR-0051 requires every UI message in every language, but lets learning content ship in English first. There are about 350 parts with three short paragraphs each, so putting the text in `messages/` would have meant translating more than a thousand new paragraphs in the same change. As content, translations can follow by adding `fr.md` and friends beside each `en.md`, with no code change.

The folder is deliberately not a `ContentKind`: a part description has no JSON, order, topic or unlock rules. It is not in the content index, and it is not checked by `content:check`. `tests/unit/part-descriptions.test.ts` instead requires an `en.md` with an `## about` section for every Component and Board definition, and no folder for a part that doesn't exist. `src/learning/content/parts.ts` loads one description lazily when its dialog opens.

**The build-time content index records the parts each Lesson, Template and Quiz uses.** Before this change, only Lessons had a `components` list, and it held only the Components in the Lesson's Circuit. Now `componentsIn` (in `scripts/content-plugin.ts`) collects:

- every Component and Board in every Circuit an item holds (a Quiz's question Circuits included);
- the board a board Quiz is about;
- the part a Quiz type with no Circuit is about (a colour-band Quiz is about the resistor).

Lessons, Templates and Quizzes all carry the list. The dialog filters the index on it, so it never loads an item to find out what is in it. It lists only the exact part (an LED doesn't list the RGB LED's Templates). Mission Ghosts and Challenge allowed-part lists are not counted: Missions and Challenges are left out of the dialog for now.

The Library's Lesson links (#79) use the same list, so a Board id can now appear there. The Library only shows Components, so nothing changes for it.
