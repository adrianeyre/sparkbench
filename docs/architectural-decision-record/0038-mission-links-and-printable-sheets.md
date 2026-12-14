# Teachers share Missions through URL fragments and printed sheets

Teacher and parent mode (#118) needs no accounts or server. A Mission link puts the Mission in the URL fragment (`#mission=<id>`, and `&exam=1` to turn exam mode on), like share links (ADR-0009): the fragment never reaches a server. At start-up, after the auto-save is restored, the link opens that Mission at Step 1 and is then removed from the address bar, so a reload doesn't restart it. A link opens its Mission even if it is still locked on that device: the teacher chose it.

The printable sheet is the Mission's own content (title, summary and Step text), a parts list from the starting Circuit and the Steps' Ghosts, and ruled space for answers. A print stylesheet hides the app and the sheet's controls and sets 15 mm page margins with fluid widths, so A4 and US Letter both fit. It prints black on white with no colour-only cues, so it reads in black and white.
