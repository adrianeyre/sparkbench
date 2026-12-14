# scene

The 3D bench: three.js rendering, the procedural geometry for boards and parts, the camera, and the scene controller. The controller subscribes to the model and drives three.js imperatively ([ADR-0006](../../docs/architectural-decision-record/0006-svelte-chrome-imperative-threejs.md)).

The scene is a view of the model and owns no state of its own.

`pcb/` is the PCB view's 3D preview (#116): a separate small renderer that draws a `PcbLayout` on demand ([ADR-0036](../../docs/architectural-decision-record/0036-schematic-and-pcb-are-derived-views.md)).
