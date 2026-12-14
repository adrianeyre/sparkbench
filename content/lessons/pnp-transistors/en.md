## title

PNP transistors

## summary

A PNP transistor switches on when its base is pulled down to −.

## overview

The NPN transistor has a twin: the **PNP transistor**. It works the other way round.

In a PNP transistor, the emitter goes to +. Current flows in at the emitter and out at the collector. It switches on when a small current flows **out** of the base, towards −.

So an NPN transistor switches on when you pull its base up. A PNP transistor switches on when you pull its base down. Engineers often use a PNP transistor to switch the + side of a part, and an NPN to switch the − side.

## components

- **Battery**: 9 V.
- **PNP transistor**: its emitter joins the + rail.
- **Base resistor**: 10 kΩ, from the base to the switch.
- **Toggle switch**: joins the base resistor to −. It starts off.
- **Resistor**: 470 Ω, to keep the LED safe.
- **LED**: on the collector side, between the transistor and −.

## circuit

Press **Run**. The LED is dark: the base has nowhere to send its current.

Tick the switch's **Switch on** setting. Now a small current flows out of the base, through the resistor and the switch, to −. The transistor turns on, and the LED lights.

Try the swap list on the transistor. Swap it for an NPN transistor and nothing lights, because an NPN transistor is the wrong way round here.

## maths

The base current flows out of the base, so the 0.7 V is lost the other way round:

$$ I_B = (V - 0.7) / R_B = ({{ battery.voltage }} - 0.7 V) / {{ rb.resistance }} = {{ (battery.voltage - 0.7) / rb.resistance : A }} $$

When the transistor is fully on, the LED's current is set by its resistor:

$$ I_C ≈ (V - V_LED) / R = {{ (battery.voltage - 2) / resistor.resistance : A }} $$

Right now {{ I(rb) }} flows out of the base and {{ I(led) }} flows through the LED.

## deeper:high-side

Switching the + side of a load is called **high-side** switching; switching the − side is **low-side**. Low-side switching with an NPN is simpler, but sometimes the load must keep its − connection to ground, such as a sensor that shares ground with a microcontroller. Then a PNP on the high side does the job. If the load runs from a higher voltage than the controlling signal, an NPN is often used to pull the PNP's base down.
