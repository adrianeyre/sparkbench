<!-- Mission 281. Words only: the circuit and checks are in pick-a-changeover-switch.json. -->

## title

Pick a changeover switch

## summary

A changeover switch has a middle leg that joins one side or the other. Use one to choose between two lights.

## complete

Your switch picked the light. Its middle leg joins side 1 or side 2, never both. A slide switch, a toggle SPDT switch and a mini slide switch all work this way.

## step:add-switch

A red LED and a green LED are on the board, each with its resistor. Add a **changeover switch** with its middle leg by the red wire. One outer leg goes to the red LED’s resistor, and the other to the green LED’s resistor. A **slide switch** is a good start. A **toggle SPDT switch** or a **mini slide switch** will do too. Press **Run**. The red LED lights.

## step:flip

Select the switch and tick **Switch on**. Press **Run**. Now the green LED lights, and the red one goes out.

## tip:flip

Select the switch, then tick **Switch on**. Press **Run**.

## hint:needs-switch

Drag a changeover switch from the **Parts** drawer onto the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:common-not-to-plus

The switch’s middle leg (C) must share a column with the red wire.

## hint:red-current

The red LED current is not right yet.

## hint:red-off

The red LED is off. One outer leg must share a column with the red LED’s resistor. Is **Switch on** ticked? Untick it.

## hint:green-current

The green LED current is not right yet.

## hint:green-off

The green LED is off. The other outer leg must share a column with the green LED’s resistor. Is **Switch on** ticked?

## hint:red-still-on

The red LED is still lit. A changeover switch joins only one side at a time: tick **Switch on**.

## deeper:spdt-names

This kind of switch is called **SPDT**: single pole, double throw. A slide switch, a toggle SPDT switch and a mini slide switch all have three legs. The middle one is the **common**. It always joins one of the two outer legs.
