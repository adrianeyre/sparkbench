<!-- Mission 168. Words only: the circuit and checks are in d1-mini-deep-sleep.json. -->

## title

Wake the D1 mini from deep sleep

## summary

A D1 mini on a battery sleeps most of the time to save power. Deep sleep stops it completely, and only one wire can wake it.

## complete

It sleeps and wakes again and again. When the sleep is over, the ESP8266 pulses GPIO 16 (D0) LOW. Wired to RST, that pulse restarts the Program from the top.

## step:add-wake-wire

The **D1 mini-style board** has a **C** Program that prints **Wake** and then sleeps for a second. Select it to read it.

Wire **D0** to **RST**.

## step:run-it

Press **Run** and open the **Serial monitor**. **Wake** appears once a second.

## tip:run-it

Press **Run** and watch the Serial monitor.

## hint:no-wake-wire

Join the board’s **D0** Pin to its **RST** Pin with one Wire, through the breadboard.

## hint:wakes-once

It woke only once. The wake pulse comes out of **D0**, so **D0** must be wired to **RST**.

## deeper:deep-sleep

In deep sleep the chip turns almost everything off and draws about 20 µA instead of 70 mA. Only a tiny timer keeps running.

## deeper:why-reset

Waking from deep sleep is a reset. Variables start again, so a real sensor saves its count in the clock’s small memory first.
