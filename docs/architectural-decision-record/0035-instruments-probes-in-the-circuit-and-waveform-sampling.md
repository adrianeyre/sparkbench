# Oscilloscope probes are saved in the Circuit; the Run samples fast enough for its waveforms

The oscilloscope (#62) has two channels. Where each probe sits is saved in the Circuit as `probes` (save format version 3, an identity migration from version 2, which added solder in [ADR-0029](0029-solder-joints-and-bridges-in-the-circuit.md)) and is changed with a `setProbe` command. That command is a new **instrument** kind: it can be undone, but unlike a structural edit it does not end the Run ([ADR-0022](0022-settings-versus-stimuli.md)), and unlike a Setting it changes nothing the solver sees. Removing a Component or Board removes any probe on it in the same command. The multimeter's probes stay out of the Circuit, because a reading is a one-off question. A scope set-up, though, is part of the experiment you share.

The scope's settings (time/div, volts/div, offset, trigger) are not saved. They are how you look at the circuit, not part of it.

The function generator (#63) is a Component (main's definition, [ADR-0026](0026-digital-block-primitive-waveforms-and-numeric-stimuli.md)), so its Settings are saved, undoable and change live like any other. On top of main's waveform engine:

- the solver re-reads waveforms when a Setting replaces the element during a Run, so new edges are landed on at once;
- a step that lands on an edge is recognised (the look-back is a fraction of a period, outside `nextWaveformBreak`'s margin), so the circuit is re-solved there;
- samples before an edge interpolate towards the level just before it, so square waves are drawn square;
- only a step that lands on an edge sees the level before it; any other step (such as one ending a rounding error after an edge, at a paced Run's batch boundary) sees the level after it. Otherwise the input would glitch back for one step and a clocked counter would count the glitch.

The Run's output sample interval follows the fastest waveform: about 40 samples per period, rounded down to 1, 2 or 5 × 10ⁿ, never below 5 µs and never above 1 ms. Every instrument reads the same fixed-interval samples. The scope's time axis is simulated time, so a Run that falls behind real time still shows the right shape.

The Bench draws an LED from its current averaged over the last 40 ms of simulated time (scaled by the time scale), roughly how the eye integrates light. A 1 Hz square wave visibly blinks; at 50 Hz the LED glows steadily at reduced brightness. Explain mode and instruments still show instantaneous values.
