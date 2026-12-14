<!-- Template. Words only: the Circuit is in opto-triac-lamp-switch.json. -->

## title

Opto-TRIAC lamp switch

## summary

A 9 V switch turns on a mains lamp through a MOC3021 opto-TRIAC: light, not wire, crosses the gap.

## run

Never work on real mains: this is a simulation. Select the switch and tick **Switch on**, then press **Run**: the MOC3021’s LED lights, its light-driven TRIAC fires the BT136 in every half-cycle, and the lamp comes on. The battery side never touches the mains side.
