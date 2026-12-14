---
status: accepted
---

# Every Catalogue entry is covered by a Template, a Mission and a Quiz

Every Catalogue entry needs three things:

- at least one Template
- at least one Mission whose Step check involves it
- at least one Quiz question about it

A unit test enforces this, starting with an allowlist of today's gaps that has to shrink to empty. Close variants are covered by **Family** Missions: a Step may accept any member of a Family, and each member is covered when a Step names it. Each member still gets its own Quiz question about what makes it different. Considered: a separate Mission for every entry (about 50 near-identical transistor Missions), which was rejected as padding.

## How it works

- Families are defined once, in `src/model/families.ts`: each is a list of Component definition ids, and a Component is in at most one Family. A Step check's part selector names either one kind (`{ "kind": "bc548-transistor" }`) or a Family (`{ "family": "small-signal-npn" }`); a Family selector matches any member, and can still constrain Settings.
- `tests/unit/learning-coverage.test.ts` counts an entry as covered by a Mission when a Step's check names it (a Family selector names every member) or its Ghost hint places it, and a Board when a Mission is built on it. It is covered by a Quiz when it is in a question's Circuit or is the board a board Quiz is about, and by a Template when it is in the Template's Circuit.
- The gaps are listed in `tests/unit/learning-coverage-allowlist.json`, split into `noMission` and `noQuiz`. The test fails when an entry is uncovered and not listed, and when a listed entry has become covered, so the list only shrinks.
- Members of a Family may differ in pinout (a CD4081 and a 74HC08), so a Family Step that must work for every member checks what the part does, such as an LED's current, rather than which numbered Pin joins what.

