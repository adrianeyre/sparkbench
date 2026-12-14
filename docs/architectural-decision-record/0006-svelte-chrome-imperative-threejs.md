# Svelte 5 for the UI chrome; three.js driven imperatively

The 2D interface (parts drawer, panels, lessons, quizzes, settings) is built with Svelte 5, chosen for its small runtime to meet the <3 s load and Lighthouse >85 targets. The 3D bench is plain three.js, updated by a scene controller that subscribes to the circuit model. It is deliberately not written as declarative components (no react-three-fiber or Threlte), because the scene is a view of the model and should not own any state.

## Considered Options

- **React + react-three-fiber**: large ecosystem, but a heavier runtime, and it encourages putting state in the scene tree.
- **Vanilla TS everywhere**: smallest bundle, but too much hand-built UI for lessons, quizzes and settings.

## Consequences

- `model/` and `sim/` are plain TypeScript with no Svelte runes or stores. The Svelte UI and the three.js scene controller both subscribe to the model through the same small adapter. This keeps the model and solver unit-testable in Node and usable inside the worker.
