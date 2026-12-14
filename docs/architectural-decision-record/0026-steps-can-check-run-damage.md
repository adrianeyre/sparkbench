# Mission Steps can check for damage in the current Run

Some Missions teach by letting something fail: Mission 3 burns an LED out on purpose before fixing it. The Step check language (ADR-0017) gains one predicate for this, `damaged`: it passes when a matching Component has been damaged during the current Run. Because damage belongs to the Run (ADR-0016), it reads the Run's Fault list, never the Circuit. With `not`, the same predicate asks the learner to press Reset. Checking a measurement instead (for example, a very high LED current) was rejected: a burnt LED goes open at once, so the current is zero by the time anyone looks. A `not` check reports only its own reason, so content needs no hint text for the check inside it.

Steps with nothing to place (Run it, flip a switch, turn a knob) can't show a Ghost hint. Instead, they have a written tip (`## tip:<step>`) that the same Hint button shows, so every Step has a hint.
