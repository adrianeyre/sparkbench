<!-- Mission 42. Words only: the circuit and checks are in staircase-light.json. -->

## title

Staircase light

## summary

Turn one light on or off from two places, like the switches at the top and bottom of the stairs.

## complete

You built a two-way switch. Each switch picks one of two wires. When both pick the same wire the light is on. Flip either one and they no longer match, so the light goes off.

## step:add-downstairs

The upstairs switch is joined to +. Add a second **slide switch** for downstairs. Its middle leg goes by the lamp’s resistor. One outer leg goes in line with the upstairs switch’s first leg. Press **Run**: the lamp lights.

## step:second-wire

Now add the second **Wire** between the two switches, joining their other outer legs. Select the upstairs switch and tick **Switch on**: the lamp goes off. Then tick **Switch on** for the downstairs one too. The lamp is back!

## hint:needs-switch

Drag a slide switch from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:lamp-not-on-switch

The downstairs switch’s middle leg must share a column with the lamp’s resistor.

## hint:lamp-current

The lamp current is not right yet.

## hint:lamp-off

The lamp is off. The two switches must pick the same wire. Check that both are set the same way.

## hint:flip-both

Tick **Switch on** for both slide switches.

## deeper:two-way

Electricians call this **two-way switching**. The two wires between the switches are called **strappers**. For three or more switches, a special **intermediate** switch in the middle swaps the two strappers over.
