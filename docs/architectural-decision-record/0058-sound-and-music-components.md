# Twenty sound and music Components, a sound-module block, and collapsible Bench lists

Sparkbench could already beep: an active buzzer at 2.3 kHz and a passive buzzer that sounds at the frequency driving it (#76). There was no way to make music. This adds a **Sound & music** group of 20 Components and a Template for each (`src/model/definitions/audio.ts`, `scripts/templates/specs/sound.ts`):

- **Transducers:** an 8 Ω speaker, a piezo disc and a 32 Ω earphone. Like the passive buzzer, they sound at the frequency they are driven with. They also respond to much smaller signals: a digital block may now set its own `powerOn`/`powerOff` voltages in its params. A speaker hears 0.3 V, an earphone 0.1 V, and a buzzer still needs 2 V.
- **Chips:** an LM386-style amplifier and a UM66-style melody IC. The amplifier is the op-amp macro-model inside a push-pull transistor stage. It has an AC-coupled input, about 20 times gain, and an output resting at half the supply (its BYPASS Pin), so it drives a speaker through a capacitor. The melody IC drives its OUT Pin with Jingle Bells as a square wave and makes no sound itself.
- **Sound modules:** tone, music box, doorbell chime, siren, 12 V alarm sounder, electric bell, phone ringer, metronome, white noise, drum, sound effects, keyboard, theremin, VCO and step sequencer.

## The sound module is one new digital logic, driven by data

The modules share one new behaviour, `soundModule` (`src/sim/sound.ts`), set up by params:

- A **mode**: play a score, hold a tone, follow a theremin's hand distance (a Stimulus), follow a VCO's control voltage (1 V an octave), play the highest key input held, step on each clock edge, or drive an output (the melody IC).
- A **score**: notes in Hz and beats, with glides (siren, laser, kick drum), trills (bell, ringer), rests, and a per-note waveform (a snare is noise). Melodies are written compactly (`"E4 E4 F4 G4/2"`) and leave a short gap at the end of each note, so repeated notes are heard apart. Scores loop while powered, or play once per rising edge of TRIG.
- The tones are worked out from the time, not stepped, so a module adds no solver events. The exceptions are a VCO, which reads its CV every 5 ms, and the melody IC, whose OUT Pin switches at audio rate like a 555.

The block reports `tone`, `wave` and `volume` (from the supply against the module's rated voltage) with each sample. The Bench plays that through the existing audio system. Each voice is now an oscillator of the reported waveform (square, sine, triangle or sawtooth) or band-passed noise, with pitch changes smoothed over 10 ms so a siren glides. Sound stays muted by default and needs a user gesture (#76). Transducers report `driven`, so a speaker sounds steadily even though it is only powered for half of each cycle.

## Settings feed the block, live

A digital block's params may now be any `Param`, so an enum Setting picks a tune, chime, drum, effect or pattern through a `lookup`, and a number Setting sets the tempo or octave. When such a Setting changes during a Run, the page sends the Component's digital blocks with the elements (`setSetting.digital`). The digital engine updates the params object the logic reads, so a new tune or tempo is heard at once, with no restart.

## Templates and the new topic

The 20 Templates make a new topic, **Sound and music**, which is the 12th. It appears in the Template picker. The Lessons page lists only `LESSON_TOPICS`, the first 11, so it shows no empty topic until Sound and music has Lessons. There are now 120 Templates. The original 100 are unchanged, and the generator writes them byte for byte as before. `tests/unit/templates-content.test.ts` checks that every new Component is used by a Template, and that each Template makes the sound its words promise: by itself, or after its button is pressed.

## Collapsible Bench lists

The Properties panel's Bench list (Boards, Components, Wires) grew long with big Templates. Each category is now a native `<details>` with its count, like the Parts drawer's groups (ADR-0054). All three start open, and the choice is kept under `sparkbench.bench.sections`. Selecting a Component or Wire on the Bench opens its category, so the selected row can be scrolled into view. Closing the category again while it stays selected does not reopen it.
