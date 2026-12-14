# Quality levels, draw-call batching and level of detail

Three quality levels (#113) set shadows (and their map size), effects (sparks, smoke, flashes), the largest pixel ratio, and how far away Components keep their small detail (`QUALITY` in `src/scene/looks.ts`):

| Level | Shadows | Effects | Pixel ratio | Detail kept within |
| --- | --- | --- | --- | --- |
| low | off | off | 1 | 300 mm |
| medium | 1024² | on | 1.5 | 600 mm |
| high | 2048² | on | 2 | 1200 mm |

Phones and tablets start at medium; everything else at high. When the frame rate stays below 30 fps for 5 s, the Bench offers the next level down once. Dismissing the offer stops it for good.

**Batching.** Every Component is a clone of a cached template, so its meshes share geometry and material with every other Component of the same kind. `StaticBatcher` (`src/scene/batching.ts`) draws each (geometry, material) pair used more than once as one `InstancedMesh`, so all resistor bodies take one draw call. It merges meshes with geometry of their own, such as each Wire's tube, per material. Breadboard Holes were already instanced. The original meshes stay in the scene on a layer the camera doesn't render but the raycaster does, so picking is unchanged. Materials are shared by reference, so glows and warning pulses still show. Anything that changes a transform, a visibility or a material swap marks the batches stale. While something moves (a drag, a tween, a bend), the originals are drawn instead, and the batches are rebuilt once the Bench has been still for 120 ms. Parts that move during a Run (motor rotors, relay armatures, servo arms, knobs, LED lenses) are never batched.

**Level of detail.** Meshes with a bounding radius under 2 mm (legs, colour bands, pins) are hidden on Components farther than the level's distance.

**Budget.** The benchmark Circuit is 50 Components and 100 Wires on a breadboard (`tests/e2e/quality.spec.ts`). One frame of it at medium quality must take at most `BENCHMARK_DRAW_CALL_BUDGET` = 300 draw calls, shadow pass included, and fewer than a third of the calls the same frame takes without batching. When this was written it took about 285 batched against about 1750 unbatched.

**Frame rate.** "≥ 60 fps at medium" is measured as the median frame time while the camera orbits. With a real GPU (`SPARKBENCH_REAL_GPU=1`, which launches headless Chromium with the Metal flags) the spec asserts ≥ 58 fps; rAF is capped at 60, and the 2 fps allows for timer jitter. CI's headless Chromium renders in software (SwiftShader), and the machine may be shared, so the documented CI equivalent is a median frame under 100 ms. That catches a regression of an order of magnitude without failing on runner noise.
