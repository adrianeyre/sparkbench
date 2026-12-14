---
status: accepted
---

# Digital blocks can set a resistance or a current, and SPI messages end when CS goes HIGH

The data converters and memory chips (#277) need two things the digital engine (ADR-0014) did not have.

- **The MCP4131 digital potentiometer** has a real resistor track whose wiper a Program moves. The Circuit must see the new divider at once.
- **The DAC0808** puts out a current, a share of its reference current, which an op-amp turns into a voltage.

A digital block's outputs could only be driven HIGH, LOW, floating or pulled up. We added two output types to `DigitalOutput`:

- **`resistance`**: a resistor from the output's terminal to `to` (the block's ground by default). It starts at `initial` ohms.
- **`current`**: a current source from the terminal to `to`. It starts at 0 and stops when the block loses power.

The logic sets either with `LogicContext.analog(output, value)`, after the block's propagation delay, as for a logic level. The engine changes the element as it changes a push-pull output's Norton pair, as a forced time step. So the MCP4131's track is two resistors, A to W and W to B, set from the wiper position. The DAC0808's IOUT is a current source to VEE, set from its code and the reference current. That current is measured across a 1 Ω sense resistance from VREF(+) to GND, standing in for the chip's reference amplifier, which holds VREF(+) at VREF(−) (near ground in the usual circuit, where VREF(−) takes only a bias current through its resistor).

The MCP3008, MCP4131 and 23LC1024 are new `spiDevice` kinds (ADR-0082), so the SPI wiring Diagnoses work for them with no new code. Their messages often span several `SPI.transfer` calls with CS held LOW by `digitalWrite`, and they must start afresh when CS goes HIGH: the ADC waits for a start bit again, the SRAM for a command. A board's Program runs ahead of the solver in slices, so the device's own CS input changes too late to mark that. Instead, when a board drives a Pin HIGH, the bus hub tells every SPI device whose CS is on that Net (`BusHub.spiDeselect`), at once. The MCP3008 is simulated bit by bit within a message, so a start bit anywhere works, as on the chip. The 23LC1024 ignores the clock while HOLD is LOW, and a Diagnosis (`spiHoldNotHigh`) says so when HOLD isn't on its supply or a board Pin.

The ADC0804 is an ordinary digital block with push-pull data outputs. Its RC clock is taken as fitted: a reading takes 100 µs, and the clock Pins are optional.

Considered:

- **A variable resistor primitive driven by a Setting.** A Setting is the learner's, not the Program's, and changes are rare. A wiper moved by SPI needs the logic to set it.
- **Faking the DAC's output as a voltage source.** That would hide what the op-amp does, which is the point of the DAC0808.
- **Ending an SPI message on the device's CS comparator.** This is late by a whole slice, so the next message's first bytes would be lost.

## Consequences

- Other blocks that need an analogue output can use `analog`: a DAC, a digital pot or a current sink.
- A Program that keeps CS LOW across two messages gets what a real chip gives: the second is not a new command.
- The ADC0804 can't be made to fail by a missing clock capacitor.
