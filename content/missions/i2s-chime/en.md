<!-- Mission 185. Words only: the circuit and checks are in i2s-chime.json. -->

## title

A chime in numbers

## summary

Send sound as numbers. An ESP32 sends a two-note chime over I2S to a MAX98357, which drives a speaker loud enough for a room.

## complete

The chime plays. The ESP32 sends 8000 numbers a second on DIN, ticking BCLK for each bit; LRC says which channel each number is for, and the MAX98357 turns them into sound.

## step:add-amplifier

The ESP32’s Program sends a chime over **I2S**. Select the board to read it.

Add the **MAX98357** amplifier. Wire **VIN** to the battery’s **+**, then the three I2S wires: **BCLK** to **D21**, **LRC** to **D22** and **DIN** to **D23**. Leave its **GND** for now.

## step:share-ground

With no ground, the amplifier has no return path and can’t tell HIGH from LOW. Add a **Wire** from its **GND** to the **−** rail, where the ESP32’s GND is. Press **Run** and turn the sound on.

## hint:needs-amplifier

Drag a **MAX98357** from the **Parts** drawer (it is with the sound parts).

## hint:amp-not-powered

Wire the amplifier’s **VIN** to the battery’s **+** rail.

## hint:clocks-not-wired

**BCLK** (the bit clock) goes to **D21** and **LRC** (left or right) to **D22**. Swapped, the amplifier hears nothing.

## hint:data-not-wired

**DIN** carries the numbers: wire it to **D23**.

## hint:no-common-ground

Wire the amplifier’s **GND** to the **−** rail. The ESP32’s GND is there too, so they share a ground.

## hint:no-chime

Press **Run** and wait half a second for “Dong” in the Serial monitor.

## deeper:why-digital

A wire carrying sound as a voltage picks up hum and hiss. I2S sends the sound as numbers instead, so it arrives exactly as it left. Only the amplifier turns it back into a voltage.

## deeper:class-d

The MAX98357 is a class D amplifier: it switches its output fully on and off very fast. The speaker averages the pulses into sound, and little power is wasted as heat.
