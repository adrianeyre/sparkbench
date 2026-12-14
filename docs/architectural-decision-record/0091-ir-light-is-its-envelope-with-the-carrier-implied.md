---
status: proposed
---

# IR light is its envelope, with the 38 kHz carrier implied

ADR-0084 says an IR message reaches every IR receiver that is powered and not covered, and that an IR LED sends one only when a board drives it with a recognised protocol at about 38 kHz (#234). A real sender switches its LED on and off 38 000 times a second inside each burst (a mark); the receiver's demodulator turns the bursts back into a clean pulse train on OUT. Simulating every carrier cycle would be about 2 000 solver events per NEC message, for nothing a learner can see.

So IR light is carried as its envelope: one edge where each mark starts and one where it ends.

- The Run's bus hub holds an `IrAir`. **Emitters** tell it when their light comes on and goes off: the IR remote (while a key is held) and an infrared LED. While any emitter is lit, every receiver that is powered and not covered drives OUT LOW (active low), so OUT carries exactly the pulse train a real receiver gives: `pulseIn`, the oscilloscope and the decoders see it.
- A board's IR sender (`IrSender.sendNEC`, `ir_tx`) drives its Pin HIGH for each mark, as if the carrier were inside it, and tells the air when its marks are. An infrared LED counts as an emitter only while it is lit (about 1 mA or more, seen by a small block across it) **and** a sender is in a mark. An infrared LED lit steadily from a battery, or by `digitalWrite`, is not an IR message, as a real receiver ignores unmodulated IR; one wired backwards never lights, so it sends nothing.
- The IR remote is a Bench-mount Component with no Pins: a coin cell inside powers its block. Its keys are one Stimulus of a new kind, `keys`, whose value is the index of the key held (−1 for none), so one key is held at a time, as on a real remote.
- Receivers decode nothing themselves. C's `IrReceiver` and Python's `ir_rx` decode NEC from the edges on their Pin (`watchPin`, ADR-0087), so a wrong Pin, a covered receiver or a missing common ground loses the message as it would on a real board.

Considered: simulating the carrier (exact, but thousands of events a message and no visible gain); passing decoded messages straight from sender to receiver library (cheap, but then OUT, `pulseIn` and the oscilloscope would show nothing, and wiring mistakes would go unpunished); deciding an LED is "modulated" from the net it shares with the sender's Pin (fails with the usual series resistor between them).

## Consequences

- The oscilloscope on a sender's Pin shows solid HIGH bursts, not a 38 kHz square wave; the docs say so.
- Two emitters lit at once overlap and garble both messages, as in a real room.
- A Program that bit-bangs the carrier itself with `digitalWrite` and `delayMicroseconds` sends nothing; only the IR libraries send.
