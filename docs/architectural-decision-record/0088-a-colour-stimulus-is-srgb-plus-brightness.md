---
status: accepted
---

# A colour Stimulus is an sRGB colour plus a brightness, read by sensor logic

Colour sensors (TCS34725, TCS3200, APDS-9960) need a colour in front of them, and Stimuli were only booleans and numbers ([ADR-0022](0022-settings-versus-stimuli.md)). We add a third kind, `colour`, whose value is plain data:

```ts
{ r: 0–255, g: 0–255, b: 0–255, brightness: 0–1 } // r, g, b: whole numbers, sRGB as in #rrggbb
```

- **sRGB channels, not linear light.** This is what the swatch picker, a `#rrggbb` hex and content authors work in, and the same colour reads the same everywhere. Sensor logic gets linear light from `colourStimulus(ctx.stimuli, name)` (`src/model/definitions/stimulus-colour.ts`), which returns the channels plus `red`, `green`, `blue` (linear, 0–1, already scaled by `brightness`) and `clear` (their Rec. 709 luminance). Every sensor converts the same way.
- **Brightness is separate.** It is how well lit the colour is (a dim room or a covered sensor), so a learner can move it without losing the colour, and a sensor's clear channel and gain have something real to follow. A preset keeps the current brightness.
- **Passed like every other Stimulus.** The value travels the existing paths unchanged: `RunController.setStimulus`, the worker's `setStimulus` message (structured clone), `componentElements` putting start values on a digital block's `stimuli`, and `DigitalEngine.stimulus` updating them live. Only digital blocks read it. Definition validation rejects a switch, resistance or current source that follows a colour Stimulus; the event log writes it as `#rrggbb@brightness`.
- **Never saved** (ADR-0022), and content (a Challenge's starting `stimuli`, a Mission spec's `stimulus` play action) writes it as the same JSON object, checked by `stimulusValueProblem`.

During a Run the Settings panel shows a swatch with the colour's name and hex in words (colour is never the only cue), a labelled native colour picker, nine named preset buttons (red, green, blue, yellow, white, black, skin, ripe and unripe tomato) and a brightness slider. The swatches are the only colours in the UI not taken from tokens.

Considered: linear RGB in the value (accurate for physics, but authors and the picker think in hex); a hex string (compact, but brightness would need a second Stimulus and every reader would parse it); spectral data (more than any of these sensors' four filters need).

## Consequences

- A colour sensor's logic reads `colourStimulus(ctx.stimuli)` in `update` (or keeps `ctx.stimuli`, which the engine changes in place, as the DHT model does) and turns the linear channels into counts with its own gain and integration time.
- No 3D gesture changes a colour on the Bench; the Settings panel is the way to set it.
