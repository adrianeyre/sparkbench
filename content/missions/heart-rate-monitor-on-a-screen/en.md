<!-- Mission 187. Words only: the circuit and checks are in heart-rate-monitor-on-a-screen.json. -->

## title

Heart-rate monitor on a screen

## summary

The PE department wants a heart-rate monitor for the gym. Add a pulse sensor that shows the beats per minute on an OLED, then an AD8232 heart monitor for the heart’s electrical trace.

## complete

The gym has its heart-rate monitor. The pulse sensor watches blood swell the finger with each beat; the AD8232 listens to the heart’s own electrical signal. Two ways to see the same heartbeat.

## step:add-pulse-sensor

The **OLED** is already on I2C, and the board has a **C** Program loaded. Select the board to read it.

Add the **pulse sensor**. Wire **S** to **A0**, **+** to **5V** and **−** to **GND**. Press **Run**, select the pulse sensor and tick **Finger on the sensor**: the screen shows the BPM.

## step:add-ecg

Now add the **AD8232 heart monitor**. Wire **GND** to **GND**, **3.3V** to **3V3**, **OUTPUT** to **A1**, **LO+** to **D10** and **LO−** to **D11**. Press **Run**: with its pads on the skin, the screen shows the ECG reading under the BPM.

## hint:needs-pulse

Drag a **pulse sensor** from the **Parts** drawer.

## hint:pulse-not-wired

The pulse sensor needs three wires: **S** to **A0**, **+** to **5V** and **−** to **GND**.

## hint:no-bpm

No BPM yet. Press **Run**, select the pulse sensor and tick **Finger on the sensor**, then wait for two beats.

## hint:needs-ad8232

Drag an **AD8232 heart monitor** from the **Parts** drawer.

## hint:ad8232-not-wired

The AD8232 needs **3.3V** to **3V3** (not 5V), **GND** to **GND**, **OUTPUT** to **A1**, **LO+** to **D10** and **LO−** to **D11**.

## hint:no-ecg

Press **Run** again: the board checks the AD8232 when it draws the screen.

## deeper:two-ways

The pulse sensor shines green light into the finger. Each beat pushes more blood in, which soaks up more light. The AD8232 instead measures the tiny voltage the heart muscle makes as it squeezes: a few thousandths of a volt, which it amplifies about a thousand times.

## deeper:bpm

The board times the gap between two beats. 60000 milliseconds in a minute, divided by the gap, gives beats per minute: a gap of 800 ms is 75 BPM.
