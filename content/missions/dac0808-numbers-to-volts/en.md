<!-- Mission 166. Words only: the circuit and checks are in dac0808-numbers-to-volts.json. -->

## title

Numbers into voltages with the DAC0808

## summary

A DAC does the opposite of an ADC: the DAC0808 turns an 8-bit number into a current, and an op-amp turns the current into a voltage you can measure.

## complete

The board makes its own voltage. Each bit of the number switches in a current, the biggest for A1 and half as much for each bit after; the op-amp adds them up through its feedback resistor.

## step:add-dac

Here the battery’s **+** rail is 0 V, joined to the board’s **GND**, so its **−** rail is −9 V: the DAC and op-amp need a negative supply. The board runs from its USB.

Add the **DAC0808**. Power it: **VCC** (pin 13) to **5V**, **GND** (2) to the **+** rail and **VEE** (3) to the **−** rail. Wire the number: **A1** (pin 5, the biggest bit) to **D9**, down to **A8** (pin 12) on **D2**. Then two **resistors**, each set to **10 kΩ**: one from **5V** to **VREF(+)** (14), one from **VREF(−)** (15) to the **+** rail.

## step:add-op-amp

Add the **op-amp**: **V+** to **5V**, **V−** to the **−** rail, **+** input to the **+** rail (0 V), **−** input to **IOUT** (pin 4). Add a feedback **resistor** from **IOUT** to the op-amp’s **OUT** and set it to **5 kΩ**, and wire **OUT** to **A0**. Press **Run**.

## hint:needs-dac

Drag a **DAC0808** from the **Parts** drawer (it is with the chips).

## hint:dac-not-powered

**VCC** (pin 13) goes to the board’s **5V**, and the DAC’s **GND** (pin 2) to the board’s **GND**, on the **+** rail.

## hint:dac-no-vee

**VEE** (pin 3) goes to the **−** rail: −9 V here.

## hint:dac-data-not-wired

Eight data wires: **A1** (pin 5) is the biggest bit and goes to **D9**; **A8** (pin 12) is the smallest and goes to **D2**.

## hint:dac-no-reference

The reference current: a **10 kΩ** resistor from **5V** to **VREF(+)** (pin 14) gives 0.5 mA, and another **10 kΩ** joins **VREF(−)** (pin 15) to 0 V.

## hint:op-amp-not-wired

The op-amp’s **−** input goes to **IOUT** (pin 4), its **OUT** to **A0**, and its **V−** to the **−** rail.

## hint:no-voltage

Press **Run**. If the voltage stays at 0, check the **5 kΩ** resistor between **IOUT** and the op-amp’s **OUT**, and that the op-amp’s **+** input is on 0 V.

## deeper:current-output

The DAC0808 doesn’t make a voltage. It **sinks** a current into IOUT: the reference current (0.5 mA here) times the number over 256. For 255 that is about 0.498 mA.

## deeper:op-amp-converter

The op-amp keeps its − input at 0 V, so all of IOUT’s current flows through the 5 kΩ feedback resistor. Ohm’s law: 0.498 mA × 5 kΩ ≈ 2.49 V on OUT.
