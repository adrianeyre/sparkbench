<!-- Mission 257. Words only: the circuit and checks are in zener-reference.json. -->

## title

A Zener reference

## summary

A Zener diode holds a steady voltage. Each Zener has its own value, such as 3.3 V, 5.1 V or 12 V.

## complete

The Zener held a steady voltage across itself, and the resistor took the rest of the 18 V. Each Zener holds its own number: a 3.3 V one holds about 3.3 V, a 12 V one about 12 V. A TVS diode is a tough Zener that guards a circuit from voltage spikes.

## step:add-zener

The supply is a **DC supply** set to 18 V. A 470 Ω resistor leads to an empty column. Add a **Zener diode** from that column to −, backwards: its stripe goes to the resistor. A **5.1 V Zener** is a good start. A **3.3 V**, **4.7 V**, **6.2 V**, **9.1 V**, **12 V** Zener or a **TVS diode** will do too. Press **Run**.

## step:add-led

Add the **LED** after the 1 kΩ resistor. Its long leg goes by the resistor. Press **Run**. The LED glows from the steady voltage the Zener makes.

## hint:needs-zener

Drag a Zener diode from the **Parts** drawer onto the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:zener-not-to-minus

The Zener’s plain end (the anode) must join the − rail.

## hint:zener-not-to-resistor

The Zener’s stripe (the cathode) must share a column with the 470 Ω resistor.

## hint:zener-current

The Zener’s current isn’t right yet.

## hint:zener-not-holding

The Zener isn’t conducting backwards. Its stripe must face the resistor, and the supply must be 18 V.

## hint:zener-voltage

The voltage at the Zener isn’t right yet.

## hint:zener-high

The voltage is too high. Is the Zener the right way round?

## hint:needs-led

Drag an LED from the **Parts** drawer onto the board.

## hint:led-not-in-place

The LED goes from the 1 kΩ resistor to −, with its long leg by the resistor.

## hint:led-current

The LED current isn’t right yet.

## hint:led-dark

The LED is dark. Is it the right way round?

## hint:supply-not-18

Select the supply and set its **Voltage** to 18 V.

## deeper:zener-share

Wrong way round, a Zener acts like any diode: it conducts at about 0.7 V. The right way round, it blocks until the voltage across it reaches its rated value, then it conducts hard and holds that voltage. The resistor takes the difference: for a 5.1 V Zener on 18 V, the 470 Ω resistor has 12.9 V across it, so about 27 mA flows.
