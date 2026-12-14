---
status: proposed
---

# Part models are built like the real parts, from a shared parts kit, and lit by a studio environment

Every 3D model is still generated in code (PRD §1), but until now most were boxes and cylinders in flat colours. The microcontroller boards especially looked like toys next to the real boards learners hold. Three changes bring every model close to a product photo of the real part, without image files or a second copy of three.js.

**A studio environment.** `src/scene/environment.ts` builds a small room from unlit `three/webgpu` primitives and prefilters it once per renderer (PMREM, a 128 px cube). The Bench, the board stage, the PCB preview and the drawer thumbnails use it as `scene.environment`, at `ENVIRONMENT_INTENSITY`, next to their existing lamps. Without it, metal had nothing to reflect and rendered flat or black. Now header pins, USB shells, crystal cans and screw heads catch highlights, and glossy plastic and solder mask get a sheen.

The room is set up like a product-photo studio: strip lights at the sides, high on the back wall and low in front, a mid-grey floor, a dark ceiling, and only a small dim light overhead. A brighter room with a large overhead softbox lit flat tops so strongly that it filled in the sun's shadows: wires and parts stopped shadowing the breadboard. With this layout, a horizontal surface gets less fill from the studio than from the hemisphere lamp, so shadows still read, while metal sides still reflect bright surroundings.

Two kinds of surface are lit by the scene's lamps alone (`LampLitStandard`, `LampLitPhysical` in `materials.ts`):
- the bench top, so each theme keeps the look it was tuned to;
- lamps: LED lenses (`epoxy`) and display segments (`lightMaterial`). The studio's sheen washed an unlit lens out until it looked lit, which undid the dark-when-off, bright-when-on contrast that shows current flowing (#40).

**Real-part finishes.** `src/scene/materials.ts` adds the finishes parts are actually made of: moulded epoxy with a faint grain (`moulded`), glossy solder mask over glass fibre (`solderMask`, `maskPrint`, `fibreglass`), tin, gold plate, nickel and brushed metal, ceramic, and the near-black inside of a socket (`cavity`).

A finish keeps its colour and roughness in the material's own uniforms (`m.color`, `m.roughness`, read in node graphs through `materialColor` and `materialRoughness`), not as constants in the node graph. A constant is compiled into the shader, so every colour of every finish compiled its own program: an Uno-style board needed 54 fragment programs. With uniforms, all parts with the same finish share one program (the Uno now needs 14), which keeps the stall while shaders compile short.

**A parts kit.** `src/scene/geometry/parts.ts` models the packages and hardware that appear again and again, at their datasheet sizes:
- chip packages: DIP, gull-wing QFP/SOIC, QFN, SOT-223 and SOT-23;
- chip resistors and capacitors, tactile switches and crystals;
- connectors: Micro-, Mini-, C- and B-type USB sockets and barrel jacks;
- male and female headers, jumper caps and shield cans.

A `Kit` gathers a model's pieces by material and merges each material into one mesh, so a detailed model is still a handful of draw calls, and the batcher still instances repeated parts. Pin leads stay separate meshes, so `tagPinLeads` still finds them.

The boards use all three. Each board is a glass-fibre core between two solder-mask faces printed from a canvas: copper traces and vias, plated holes and castellations, and a silkscreen of outlines, Pin names, button and LED names, and header titles. Each Board feature is its real package. Small decorative parts are placed from a seed of the board's id, clear of the features, so a board looks the same every time. Decorative parts are not Board features: picking, the Find the part Quizzes and Rebuild the board see only the features, as before. A breadboard board's header pins, spacers and solder now belong to its header feature, so Rebuild the board hides them with it.

## Consequences

- Visual baselines (`tests/e2e/*-snapshots`) change and were refreshed.
- The Micro-USB features of the ESP32-, NodeMCU-, Pico- and Blue Pill-style boards are now 5.6 × 7.5 mm (across the board's end, the way the socket faces). The Nano-style board's crystal moved 3.3 mm inward, onto the board.
- The drawer thumbnails render at most one part per animation frame, as well as one per idle period, so a busy GPU still draws the Bench between them.
- Visual baselines start with the slow-Bench hint (#113) answered, through `quietQualityHint` in `tests/e2e/helpers.ts`. The hint floats over the canvas, and busy parallel runs could trip it while shaders compiled.
- Each board carries two canvas textures (top and bottom, at most 2900 px on a side) instead of one label texture.
- Nothing carries a logo or a trademarked name (ADR-0065). Chips show their part numbers and lot codes, and the silkscreen names Pins and parts.
