---
status: accepted
---

# A picture Stimulus is one of a few built-in pictures, chosen by its index

Cameras (the ESP32-CAM-style board's OV2640, #279; the OV7670 module later) need something to look at, and ADR-0100 says a camera sees a picture chosen as a Stimulus. Stimuli were booleans, numbers, colours (ADR-0088) and a remote's keys. We add a fifth kind, `picture`:

```ts
{ type: 'picture'; default: number } // the value: an index in PICTURES
```

- **A small set of built-in pictures.** `PICTURES` (`src/model/definitions/stimulus-picture.ts`) lists seven: a plain wall, a face, a person at a door, a red ball, a sunset, night, and colour bars. Each is a procedural function from a point (`u` across, `v` down, 0–1) to an sRGB colour, so there are no image files (and no binary assets), every camera resolution reads the same picture, and the UI's thumbnails draw from the same function.
- **The value is the index**, a plain number, like a remote's key (`keys`). It travels every Stimulus path unchanged: `RunController.setStimulus`, the worker message, `componentElements` putting start values on a digital block's `stimuli`, `DigitalEngine.stimulus`, the event log, a Challenge's starting `stimuli` and a Mission spec's `stimulus` play action, checked by `stimulusValueProblem`. The list is **append-only**: a picture keeps its index for ever.
- **Read by logic, never by the solver.** A camera's logic reads `pictureStimulus(stimuli, name)`, which gives the picture's id, `at(u, v)`, `render(width, height, format)` (greyscale, big-endian RGB565 or RGB888, each pixel the average of four samples) and its average brightness. A switch or resistance can't follow a picture Stimulus. A board's Python modules reach their own Stimuli through `PythonHost.stimulus`.
- **Never saved** (ADR-0022).

During a Run the Settings panel shows a group of picture buttons, each a small thumbnail with the picture's name in words (the picture is never the only cue), the chosen one pressed.

Considered: uploaded images (needs files, storage and moderation, and content couldn't rely on them); a string id as the value (robust to reordering, but `StimulusValue` would gain strings that every reader would have to tell apart from numbers); real photographs (binary assets, ADR-0080).

## Consequences

- A new camera part declares `stimuli: { picture: { type: 'picture', default: … } }` and reads `pictureStimulus(ctx.stimuli)` (or `PythonHost.stimulus('picture')` in a Python module) when the Program captures a frame. It sends the bytes `render` gives in its own format and resolution.
- The ESP32-CAM-style board's `camera` module renders the frame at capture time; JPEG frames are stand-ins (the markers round a body whose length follows the picture's detail), not decodable images.
- Adding a picture means appending to `PICTURES` and naming it in the UI messages; nothing else changes.
- The camera is Python only for now: the C subset has no pointers or structs, so `esp_camera_fb_get()` and its frame buffer can't be written in it.
- The ESP32-CAM-style board's microSD slot is a Board feature only. A Program can't open a file on it until the pretend SD-card file system (#248) lands; that work can attach to the slot without changing the picture Stimulus.
