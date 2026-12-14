# The app remembers its layout, and Lessons, Missions and Quizzes are grouped into topic accordions

Before this change, a reload closed every Instrument, reset the Bench view and reopened every list. With 141 Lessons, 100 Missions, 104 Quizzes and 209 Templates, long flat lists were hard to scan.

## One localStorage key for the layout

`src/ui/saved-layout.svelte.ts` keeps one JSON object under `sparkbench.layout`, as name → value. It holds:

- whether the multimeter, oscilloscope, graphs, Serial monitor, Assembly and Challenges panels are open;
- which tool panels are minimised (`tools.minimised`);
- the multimeter's mode and the oscilloscope's display settings;
- the Bench view (Bench, schematic or PCB);
- which accordion sections are open: Lesson, Mission and Quiz topics, Template categories, and open datasheets in the Components index.

`src/ui/remember-layout.svelte.ts` restores these values once when the app starts and saves every change. Embeds never use it. Stored values are checked against the defaults' types (`mergeLike`, `asOpenRecord`, `asStringList`), so a layout saved by an older version, or one that is malformed, falls back to the defaults and never breaks the app.

The keys that already existed stay as they are, so no setting is lost:

- `sparkbench.drawer.collapsed`, `sparkbench.panel.collapsed`, `sparkbench.drawer.width` and `sparkbench.panel.width` for the side panels;
- `sparkbench.drawer.sections` and `sparkbench.bench.sections` for those lists.

Probes are saved with the Circuit, not with the layout.

## Tool panels can be minimised

Each tool panel on the Bench is wrapped in `ToolSlot`. ToolSlot has a minimise and restore button, and a minimised panel shows only its title bar.

## Topic accordions

`TopicAccordion.svelte` is a native `<details>` element for one topic. Its summary line shows the topic's progress counter and meter. The Lessons, Missions and Quiz pages each list their topics in course order. The first topic is open the first time, and after that the learner's choice is kept. The Missions page no longer has a separate progress card, because each topic now shows its own counter. When the learner closes a Lesson or Quiz, its topic is opened so focus can go back to the item.

## Consequences

- The cookie policy lists `sparkbench.layout`, plus the side panel keys that were missing from it. `tests/unit/footer-documents.test.ts` checks that every stored key is listed.
- An item in a closed topic is still in the page but not visible. The end-to-end tests open its topic first with the `reveal` helper.
