# Component damage belongs to the Run, not the Circuit

When a component fails during a Run (a burnt-out LED, a short), the damage is part of that Run and Reset clears it. The saved Circuit never contains damaged components. This is deliberately less realistic than "stays broken until replaced", to keep Sparkbench safe to fail. Debug-this challenges start from a deliberately faulty layout, not a pre-damaged component.
