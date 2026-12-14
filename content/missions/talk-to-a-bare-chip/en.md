<!-- Mission 406. Words only: the circuit and checks are in talk-to-a-bare-chip.json. -->

## title

Talk to a bare chip over USB-serial

## summary

A chip on its own has no USB. Link its serial Pins to the computer with a USB-serial module, then send its words out as RS-232 with a MAX232.

## complete

You talked to a bare chip. The USB-serial module turns its 0 V and 5 V serial into USB, so the Serial monitor can show it. The MAX232 turns the same signal into the ±8 V of an old RS-232 port, upside down, so it can travel down a long cable.

## step:add-usb-serial

The chip has a program that counts, but no USB. Add a **USB-serial module**. Cross the lines: its RXD to the chip’s TXD (Pin 3), and its TXD to the chip’s RXD (Pin 2). Its GND goes to the chip’s GND (Pin 8) and its 5V powers the chip. Press **Run** and open the Serial monitor.

## step:add-max232

Old machines talk **RS-232**: about −8 V and +8 V. Add a **MAX232** across the middle of the breadboard. Pin 16 goes to 5V and pin 15 to GND. Join pin 11 (T1IN) to the chip’s TXD (Pin 3). Add its four capacitors and set each to 1 µF, then press **Run**.

## hint:needs-module

Drag a USB-serial module (CH340 or FT232) from the **Parts** drawer.

## hint:rxd-not-to-tx

The module’s RXD must join the chip’s TXD (Pin 3). TX always goes to RX: the lines cross.

## hint:txd-not-to-rx

The module’s TXD must join the chip’s RXD (Pin 2).

## hint:module-gnd

The module’s GND must join the chip’s GND.

## hint:no-count

Nothing came through. Check the lines cross, and that the module’s baud rate is 9600, as in the program.

## hint:needs-max232

Drag a MAX232 chip from the **Parts** drawer and put it across the middle gap.

## hint:t1in-not-to-tx

Pin 11 of the MAX232 (T1IN) must join the chip’s TXD, Pin 3.

## hint:max232-gnd

Pin 15 of the MAX232 is its ground: join it to the chip’s GND (Pin 8).

## hint:needs-capacitors

The MAX232 needs four 1 µF capacitors to make its ±8 V.

## hint:pump-cap-1

One capacitor’s + leg goes on pin 1 (C1+) and its − leg on pin 3 (C1−).

## deeper:why-cross

Each side sends on TX and listens on RX. So one side’s TX must go to the other side’s RX, and back the other way. Joining TX to TX is like two people talking into each other’s mouths.

## deeper:charge-pump

The MAX232 has only 5 V, but RS-232 wants about ±8 V. Its **charge pump** uses the capacitors like buckets: it fills one from 5 V, then stacks it on top of the supply to double it, and flips another below 0 V.

## deeper:stand-in

This ATmega328P runs on its own 8 MHz internal clock, so it needs no crystal. An Uno’s chip uses a 16 MHz crystal instead, and an FT232 can reset the chip through DTR to load new programs.
