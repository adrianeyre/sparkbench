# One shared audio context, muted by default and started from a user gesture

Sound (#76) is for buzzers and relay clicks. The app has a single `AudioSystem` (`src/ui/audio/audio.svelte.ts`). Sound is muted by default and the choice is stored in localStorage. No `AudioContext` exists until the user turns sound on, or, if sound was left on, until their first tap or key press. Browsers, iOS Safari above all, only let audio start from a gesture, and a context made earlier stays suspended.

The simulation never makes sound. The UI derives which buzzers should be sounding from the Run's digital snapshot (a buzzer block reports its tone in Hz) and passes them to the audio system, which keeps one square-wave oscillator per sounding buzzer. A relay click is a short burst of noise played when the relay's `energised` state changes. Muting stops every oscillator at once and suspends the context. The wanted tones are remembered, so unmuting during a Run brings them back.

Sound is never the only cue. A buzzer's tone and a relay's state are also shown in words in the Component's live readout, and the relay's armature visibly moves.
