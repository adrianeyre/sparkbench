<!-- Mission 410. Words only: the circuit and checks are in haptic-door-lock.json. -->

## title

Click to unlock

## summary

A button opens a 12 V solenoid lock for 2 seconds, and a DRV2605 gives a crisp haptic click so you feel it work.

## complete

Your lock clicks and opens. The DRV2605 played effect 1, a strong click, on the vibration motor, while the TIP120 pulled the lock’s bolt in. The diode across the lock catches the coil’s kick when the bolt springs back.

## step:add-haptic

Add the **DRV2605** haptic driver. VIN goes to the board’s 5V and GND to the − rail. SDA goes to A4 and SCL to A5. Put the **vibration motor** on M+ and M−. Press **Run**: the board prints Ready when it finds the chip.

## step:add-lock

Add the **solenoid lock** from the + rail to the TIP120’s collector, and a **1N4007 diode** across it, its stripe to the + rail. Press **Run** and press the button: you feel a click and the bolt pulls in for 2 seconds.

## hint:needs-drv2605

Drag a DRV2605 haptic driver from the **Parts** drawer.

## hint:sda-not-a4

The DRV2605’s SDA must join A4, the board’s I2C data Pin.

## hint:scl-not-a5

The DRV2605’s SCL must join A5, the board’s I2C clock Pin.

## hint:haptic-gnd

The DRV2605’s GND must reach the − rail, the board’s ground.

## hint:not-found

The board can’t find the DRV2605. Check SDA and SCL aren’t swapped, and that VIN has 5 V.

## hint:needs-lock

Drag a solenoid lock from the **Parts** drawer.

## hint:lock-to-plus

One of the lock’s wires must reach the + rail.

## hint:lock-to-collector

The lock’s other wire must join the TIP120’s collector (C).

## hint:lock-diode

The diode’s plain end goes on the lock’s wire at the collector, its stripe on the + rail.

## hint:lock-current

The lock isn’t doing what it should yet.

## hint:lock-off

The bolt doesn’t move. Press the button while the Circuit runs.

## deeper:haptics

Phones use haptics so you can feel a tap without looking. The DRV2605 knows 123 effects, from sharp clicks to slow ramps, so you only pick a number and say go.

## deeper:short-bursts

A solenoid lock draws about 0.8 A and turns it all into heat. Keep it on for a few seconds at most, and let the spring hold the bolt the rest of the time.
