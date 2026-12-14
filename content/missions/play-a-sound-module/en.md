<!-- Mission 247. Words only: the circuit and checks are in play-a-sound-module.json. -->

## title

Play a sound module

## summary

A sound module plays all by itself when it has power. A music box, a siren or a bell only needs a supply and a switch.

## complete

The module plays while the switch is on. These modules have the tune or the sound built in. VCC gives them power, GND completes the loop, and the switch turns them on and off. Swap in a siren, a clock chime or a phone ringer and the Circuit stays the same.

## step:add-module

Add a **sound module**. A **music box** is a good start. A **tone module**, a **siren module**, an **electric bell**, a **phone ringer** or a **clock chime module** will do too. Its GND leg goes by the black wire. Leave its VCC leg in a column of its own for now.

## step:add-switch

Add a **toggle switch** from the red wire to the module’s VCC leg. Press **Run**. Select the switch and turn it **on**. The module starts to play.

## hint:needs-module

Drag a **sound module**, such as a music box, from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:module-ground

The module’s GND leg must share a column with the black wire.

## hint:needs-switch

Drag a **toggle switch** from the **Parts** drawer.

## hint:switch-not-in-chain

The switch goes between the red wire and the module’s VCC leg. One switch leg shares a column with each.

## hint:module-current

The module is not getting the right current yet.

## hint:module-silent

No current flows. Select the switch and turn it **on**.

## deeper:inside-the-module

Each module is a tiny board with its own chip. It plays the same sound as long as it has power. Inside, a resistor-like load draws a steady current. At 5 V a module with a 250 Ω load takes about

$$ I = 5 V / 250 Ω = 20 mA $$

So a switch and a small battery are all it needs.
