<!-- Mission 178. Words only: the circuit and checks are in gesture-controlled-lamp.json. -->

## title

Gesture-controlled lamp

## summary

Your hands are covered in flour. Build a kitchen lamp you switch on and off with a wave: a PAJ7620 gesture sensor sees which way your hand sweeps.

## complete

Your lamp follows your hand. The PAJ7620 is a tiny camera with its own infrared light: it watches the shape of your hand move and works out the gesture itself.

## step:add-gesture

The board has a **C** Program and a white **lamp** LED on D13. Select the board to read it.

Add the **PAJ7620 gesture sensor**. Wire **VCC** to **5V**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**.

## step:swipe-up

Press **Run**. Select the gesture sensor and press **Swipe up**: the lamp comes on.

## step:swipe-down

Now press **Swipe down**: the lamp goes out.

## tip:swipe-up

Press **Run**, then press the gesture sensor’s **Swipe up**.

## tip:swipe-down

Keep it running and press the gesture sensor’s **Swipe down**.

## hint:needs-gesture

Drag a **PAJ7620 gesture sensor** from the **Parts** drawer.

## hint:gesture-not-wired

The gesture sensor needs four wires: **VCC** to **5V**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**.

## hint:lamp-off

The lamp is off. Press **Run**, select the gesture sensor and press **Swipe up**.

## hint:lamp-on

The lamp is still on. Keep it running and press **Swipe down**.

## deeper:camera

Inside the PAJ7620 is a camera only 30 by 30 pixels, and an infrared LED that lights your hand. It watches the bright blob of your hand move and names the gesture: up, down, left, right, forward, backward, round and round, or a wave.

## deeper:flags

The sensor keeps a note of the last gesture until the board reads it. Reading clears it, so each sweep is seen once, however often the board asks.
