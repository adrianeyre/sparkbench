## title

Capacitors store charge

## summary

A capacitor fills up with charge, then gives it back.

## overview

A **capacitor** stores electric charge, a bit like a tiny rechargeable tank. Inside are two metal plates with a thin gap between them. Charge piles up on the plates, but it can't cross the gap.

When you connect a capacitor to a battery, it fills up. When you take the battery away, it can give the charge back for a short time. That is why a camera flash can still fire, or a light can glow for a moment after you turn it off.

Big capacitors like this one have a + leg and a − leg. The long leg goes to +.

## components

- **Battery**: 9 V.
- **Toggle switch**: joins the battery to the capacitor. It starts off.
- **Resistor**: 220 Ω, so the capacitor fills without a big rush of current.
- **Capacitor**: 1000 µF. It stores the charge.
- **Resistor**: 1 kΩ, to keep the LED safe.
- **LED**: shows when current flows out of the capacitor.

## circuit

Press **Run**. The LED is dark, because the switch is off and the capacitor is empty.

Tick the switch's **Switch on** setting. The capacitor fills up and the LED lights.

Now untick **Switch on**. The battery is gone, but the LED stays lit for a moment. The capacitor is giving back its charge. Watch the LED fade as it empties.

Try a smaller capacitor, such as 100 µF. It holds less charge, so the LED fades out faster.

## maths

The charge Q a capacitor holds is its capacitance C times the voltage V across it:

$$ Q = C × V $$

Filled to the battery's full voltage, this capacitor would hold:

$$ Q = {{ capacitor.capacitance }} × {{ battery.voltage }} = {{ capacitor.capacitance * battery.voltage : C }} $$

Charge is measured in coulombs (C). One coulomb is a lot of charge, so small parts of one are common.

Right now the capacitor has {{ V(capacitor) }} across it, so it holds {{ capacitor.capacitance * V(capacitor) : C }}.

## deeper:energy

A capacitor also stores energy: E = ½ C V². At 9 V this 1000 µF capacitor holds about 40 mJ, enough to light an LED for a second or so, but tiny next to a battery. Its strength is speed: it can give its energy back almost at once, which is why camera flashes, defibrillators and power supplies use capacitors to deliver short, strong bursts.
