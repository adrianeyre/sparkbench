<!-- Mission 170. Words only: the circuit and checks are in pico2-five-volt-sonar.json. -->

## title

A 5 V sonar straight onto the Pico 2

## summary

The ultrasonic sensor needs 5 V, so its echo is a 5 V pulse. The Pico 2’s GPIO Pins can take that, so no divider is needed.

## complete

It measures distance with no divider. The RP2350’s GPIO Pins are 5 V tolerant. On the first Pico, 5 V on a Pin would damage it.

## step:add-sonar

The **Pico 2-style board** has a **Python** Program. Select it to read it.

Add the **ultrasonic sensor**. Wire **VCC** to **VBUS** (5 V), **GND** to **GND**, **Trig** to **GP14** and **Echo** straight to **GP15**.

## step:run-it

Press **Run** and open the **Serial monitor**. Change the sensor’s **Obstacle distance**: the reading follows.

## tip:run-it

Press **Run** and watch the Serial monitor.

## hint:needs-sonar

Drag an **ultrasonic sensor** from the **Parts** drawer.

## hint:sonar-not-powered

The sensor needs 5 V: wire its **VCC** to **VBUS** and its **GND** to **GND**.

## hint:sonar-not-wired

**Trig** goes to **GP14** and **Echo** to **GP15**.

## hint:no-echo

No distance yet. Check that **Trig** and **Echo** are not swapped, and that **GND** is wired.

## deeper:tolerant

5 V tolerant means a Pin can take 5 V without harm. It still reads it as HIGH and still drives only 3.3 V out. GP26–GP28, the ADC Pins, are not tolerant.

## deeper:rp2350

The RP2350 runs at 150 MHz, has twice the memory of the RP2040, and can use Arm or RISC-V cores.
