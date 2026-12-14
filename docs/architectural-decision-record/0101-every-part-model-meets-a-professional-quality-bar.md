---
status: accepted
---

# Every part model meets a professional quality bar

Every Catalogue entry, existing and new, must have a high-resolution 3D model that looks professional. Models stay generated in code from the parts kit, finishes and studio environment of ADR-0080, not authored glTF, so there's still no asset pipeline or download. "Looks real" becomes a bar a reviewer can check:

- **Size:** datasheet dimensions to within 0.1 mm for packages, leads and pitches, and to within 0.5 mm for module boards.
- **Every visible feature of the real part:**
  - lead bends and standoffs, moulding seams, ejector-pin marks and chamfers
  - the pin-1 mark, legible part markings and lot codes
  - on modules: solder-mask PCBs with traces, vias, silkscreen and the real parts placed on them
  - on displays: their bezels, flex cables and glass
- **Materials:** real finishes from `materials.ts` only (no flat unlit colours), and plenty of curve segments so nothing round looks faceted close up.
- **Quality levels:** the highest level holds up at the Bench's closest zoom, and the lowest stays within the draw-call and triangle budgets: 64 draw calls and 80,000 triangles for a Component, and 200 draw calls and 160,000 triangles for a Microcontroller board, counted on one unbatched copy close to the camera (`PART_BUDGET` and `BOARD_PART_BUDGET` in `src/scene/model-audit.ts`). Boards get more because a Circuit has one or two of them, carrying dozens of real parts, while smaller parts repeat and the batcher instances them.
- **Brands:** generic look-alikes with no logos or trademarked names (ADR-0065).
- **Evidence:** every PR that adds or changes a model shows a close-up and a drawer thumbnail beside a reference photo of the real part.

Considered: authored Blender/glTF models (more photographic, but it reverses PRD §1 and ADR-0080, adds an asset pipeline and download size, and means hand-modelling about 650 parts).

## Consequences

- An audit contact sheet (`pnpm models:sheet`, #266) renders every Catalogue entry at the closest zoom and as a thumbnail, with its triangles and draw calls at each Quality level, so gaps can be found and tracked. `docs/part-model-audit.md` records each entry as meets-bar or needs-work.
- A unit test holds every Catalogue entry to the budgets.
- The drawer thumbnails and the contact sheet stage a part the same way (`src/scene/part-pictures.ts`), so the sheet shows what the drawer does.
- Existing models that miss the bar are upgraded in their own issues. Visual baselines change as they land.
