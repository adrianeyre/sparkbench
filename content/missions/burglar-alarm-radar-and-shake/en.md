<!-- Mission 337. Words only: the circuit and checks are in burglar-alarm-radar-and-shake.json. -->

## title

Burglar alarm: radar and shake

## summary

A shed needs an alarm. Add a radar that sees someone moving, even through a wooden wall, and a sensor that feels the window being forced.

## complete

The shed is guarded. The radar sends out microwaves and notices when the echo changes, so it sees movement through wood and plastic. The vibration sensor has a tiny spring inside that rattles open when it is shaken.

## step:add-radar

The board has a Program that watches two sensors. Select the board to read it.

Add the **RCWL-0516 radar motion sensor**. Wire **VIN** to the board’s **5V** pin, **GND** to − and **OUT** to **D2**. Press **Run**, select the radar and turn on **Movement**. The yellow LED lights.

## step:radar-holds

Turn **Movement** off. The yellow LED stays on for about 2 seconds, then goes out: the radar holds its output high for a moment after the last movement.

## step:add-shake

Now add the **SW-420 vibration sensor** for the window. Wire **VCC** to **5V**, **GND** to − and **DO** to **D3**. Press **Run**, select it and raise its **Shaking** to **80%**. The red LED lights.

## tip:radar-holds

Select the radar and turn **Movement** off, then wait.

## hint:needs-radar

Drag an **RCWL-0516 radar motion sensor** from the **Parts** drawer.

## hint:short-circuit

Something joins + straight to −. Check each wire on the rails.

## hint:radar-not-powered

The radar needs **VIN** on the board’s **5V** pin and **GND** on −.

## hint:radar-not-on-d2

Wire the radar’s **OUT** to **D2**.

## hint:no-movement

The board hasn’t seen any movement yet. Press **Run**, select the radar and turn on **Movement**.

## hint:radar-led-dark

The yellow LED is off. Turn on the radar’s **Movement** while it runs, and check the LED’s wires.

## hint:radar-still-on

The yellow LED is still on. Turn **Movement** off and wait a few seconds.

## hint:needs-shake

Drag an **SW-420 vibration sensor** from the **Parts** drawer.

## hint:shake-not-powered

The vibration sensor needs **VCC** on the board’s **5V** pin and **GND** on −.

## hint:shake-not-on-d3

Wire the vibration sensor’s **DO** to **D3**.

## hint:no-shake

The board hasn’t felt a shake yet. Select the vibration sensor and raise **Shaking** to 80% while it runs.

## hint:shake-led-dark

The red LED is off. Raise the vibration sensor’s **Shaking**, and check the LED’s wires.

## deeper:radar-or-pir

A PIR sensor sees the warmth of a body moving, so it needs a clear view. The RCWL-0516 sends out microwaves and listens for the echo to change, like a police speed gun. It sees through wood, plastic and glass, so it can hide inside a box. But it can also see a curtain moving in a draught.

## deeper:sensitivity

The vibration sensor has a knob. Select it and change its **Sensitivity**: turned up, a gentle knock sets it off; turned down, it needs a hard shake. Set it so a passing lorry doesn’t trip the alarm.
