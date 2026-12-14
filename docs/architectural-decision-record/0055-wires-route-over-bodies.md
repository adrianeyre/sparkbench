# Wires lift over the bodies they cross and sort themselves into layers

A Wire with no bend points was drawn as a low arc between its ends, so a Wire crossing a chip or a capacitor went straight through it, and Wires crossing each other merged.

A Wire without bend points now runs as a flat span at a height worked out from what it crosses (`routeHeight` in `src/scene/geometry/wires.ts`):

- It clears the top of every Component body its straight line passes over (Liang–Barsky against each body's footprint), plus a clearance.
- A Wire's own end Components don't count, so a Wire that clips onto a Component doesn't jump over it.
- A Wire that crosses an earlier Wire at the same height is lifted a layer above it.

Wires with bend points keep the path the user drew. The height is part of the cache key, so moving a Component re-routes only the Wires it affects. Template layouts (ADR-0052) avoid most crossings in the first place; this keeps the rest readable and keeps user-built Circuits honest.
