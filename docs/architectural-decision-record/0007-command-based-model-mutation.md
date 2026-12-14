# All circuit edits go through commands

Every change to the circuit model is a **command** that is applied to the model and recorded as a forward/inverse patch pair. Nothing else (UI, scene, missions) edits the model directly. Undo/redo, auto-save, mission step validation and ghost-hint previews all build on this one path. We chose it up front because retrofitting a single mutation path after features edit state directly is expensive.
