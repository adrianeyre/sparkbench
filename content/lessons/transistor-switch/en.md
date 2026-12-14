## title

The transistor as a switch

## summary

A small current into the base switches on a bigger current.

## overview

A **transistor** is a switch with no moving parts. Instead of a finger, a small current turns it on.

This one is an **NPN transistor**. It has three legs: the **collector**, the **base** and the **emitter**. A big current can flow in at the collector and out at the emitter. But it only flows when a small current flows into the base.

So a tiny current can control a much bigger one. A weak signal, such as one from a sensor or a chip, can switch on a lamp, a buzzer or a motor.

## components

- **Battery**: 9 V.
- **Toggle switch**: sends a small current to the base. It starts off.
- **Base resistor**: 10 kΩ. It keeps the base current small.
- **NPN transistor**: the flat face shows its legs as E, B and C.
- **Resistor**: 470 Ω, to keep the LED safe.
- **LED**: on the collector side, where the big current flows.

## circuit

Press **Run**. The LED is dark: no current reaches the base, so the transistor is off.

Tick the switch's **Switch on** setting. A small current flows into the base, and the LED lights. Untick it and the LED goes out.

The switch only carries the small base current. The LED's current goes through the transistor instead.

## maths

The base current is set by the base resistor. About 0.7 V is lost between the base and the emitter:

$$ I_B = (V - 0.7) / R_B $$

$$ I_B = ({{ battery.voltage }} - 0.7 V) / {{ rb.resistance }} = {{ (battery.voltage - 0.7) / rb.resistance : A }} $$

When the transistor is fully on, the LED's current is set by its resistor, just as if the transistor were a wire:

$$ I_C ≈ (V - V_LED) / R = ({{ battery.voltage }} - 2 V) / {{ resistor.resistance }} = {{ (battery.voltage - 2) / resistor.resistance : A }} $$

Right now {{ I(rb) }} flows into the base and {{ I(led) }} flows through the LED.

## deeper:saturation

When a transistor is switched hard on like this it is **saturated**: there is more base current than it needs, and the voltage from collector to emitter falls to around 0.1–0.2 V. A good rule is to give the base about a tenth of the collector current you want, which makes sure the transistor saturates even with a low-gain part. Here the base gets about 0.8 mA for a collector current of about 15 mA.
