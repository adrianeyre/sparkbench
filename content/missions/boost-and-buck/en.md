<!-- Mission 397. Words only: the circuit and checks are in boost-and-buck.json. -->

## title

Up and down converters

## summary

A boost module makes 5 V from a 3.7 V cell, and a buck module makes 5 V from 12 V, both wasting little power.

## complete

Both converters make 5 V. The MT3608 boosts: it takes more current than it gives. The LM2596 bucks: it gives more current than it takes. Neither turns the difference into heat, as a plain regulator would.

## step:add-buck

The buck converter module (LM2596) is on the Bench, joined to the 12 V rails. Add the **red LED** and its 220 Ω resistor from its OUT+ to −. Press **Run**: it makes 5 V from 12 V.

## step:add-cell

The boost converter module (MT3608) is on the Bench too. Give it a supply: add an **18650 Li-ion cell** with + to its VIN+ and − to the − rail. Press **Run**: it makes 5 V from 3.7 V and the green LED lights.

## hint:needs-lm2596

The buck converter module (LM2596) must stay on the Bench.

## hint:short-circuit

The + and − rails are joined directly. Remove the Wire that joins them.

## hint:buck-not-five

Its output is not 5 V. Check IN+ goes to + and IN− to −.

## hint:buck-led-dark

The red LED does not light. Its resistor goes to OUT+, and the LED’s short leg to −.

## hint:needs-cell

Drag an 18650 Li-ion cell from the **Parts** drawer.

## hint:boost-not-on-cell

The cell’s + must go to the MT3608’s VIN+.

## hint:boost-not-five

Its output is not 5 V. Check VIN+ goes to the cell’s + and the cell’s − to the − rail.

## deeper:power-in-power-out

A converter cannot make power. Power is volts times amps, so

$$ V_in × I_in ≈ V_out × I_out / efficiency $$

The boost module gives more volts, so it must take more amps from the cell.
