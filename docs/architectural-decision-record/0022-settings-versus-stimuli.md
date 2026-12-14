# Settings are saved in the Circuit; Stimuli belong to the Run

A **Setting** is any adjustable value on a component that stays where you leave it: resistor value, battery voltage, toggle position, potentiometer position. Settings are saved in the Circuit (so they appear in share links), changed only through commands ([ADR-0007](0007-command-based-model-mutation.md)), and undoable, with a whole knob drag counting as one undo step. A **Stimulus** is a momentary outside input: holding a push button, light level on an LDR, temperature, magnet distance. Stimuli belong to the Run, are never saved and never appear in undo history. A challenge may set starting Stimuli.

Changing a Setting or Stimulus during a Run applies live. Structural edits (place, move, wire, delete) end the Run, so the connection check runs again before the next one.
