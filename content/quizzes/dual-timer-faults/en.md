## title

556 faults

## summary

A 556 flashes two LEDs at two speeds. Find the mistake in each circuit.

## question:dual-no-power

Neither LED flashes. Which wire is in the wrong place?

## hint:dual-no-power

Pin 14 is the 556’s supply.

## explain:dual-no-power

The wire to pin 14 is one column away, so neither timer has power.

## question:second-reset

The green LED flashes, but the red one never does. Which wire goes to the wrong rail?

## hint:second-reset

Each timer has its own reset pin: 4 and 10.

## explain:second-reset

Pin 10 is wired to −, so the second timer is held in reset. The first timer still runs.

## question:fast-backwards

The red LED flashes, but the green one never lights. What is wrong?

## hint:fast-backwards

Check which way the green LED faces.

## explain:fast-backwards

The green LED is the wrong way round, so it blocks the current.

## question:slow-big-resistor

The red LED is far too dim to see. Which part has the wrong value?

## hint:slow-big-resistor

Read the value of the red LED’s resistor.

## explain:slow-big-resistor

Its resistor is 470 kΩ, not 470 Ω, so almost no current flows.
