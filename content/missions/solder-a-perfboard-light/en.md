<!-- Words only: the circuit and checks are in solder-a-perfboard-light.json. -->

## title

Solder a perfboard light

## summary

A perfboard has no hidden links. Solder a resistor and an LED onto it, join their Pads, and light the LED.

## complete

Your LED glows. On a perfboard nothing is joined until you join it. Solder joints fix each leg to its Pad. Solder bridges join one Pad to the next. The current went from the battery, through the resistor and the LED, and back.

## step:solder-resistor

A **perfboard** is a board of copper Pads. Unlike a breadboard, no Pads are joined inside it. The battery's red lead ends on Pad **b1**. The resistor stands on Pads **a1** and **a5**.

Select the resistor and press **Solder** to fix both legs. Then choose the **Bridge** tool and click Pad **b1**, then Pad **a1**. That joins the red lead to the resistor. Press **Bridge** again to stop.

## tip:solder-resistor

Select the resistor, press **Solder**, then use the **Bridge** tool to join Pad b1 to Pad a1.

## step:join-led

The LED stands on Pads **a6** and **a7**. Its long leg (the anode) is on **a6**. Select the LED and press **Solder**. Then use the **Bridge** tool to join Pad **a5** to Pad **a6**. The resistor now feeds the LED.

## tip:join-led

Select the LED, press **Solder**, then use the **Bridge** tool to join Pad a5 to Pad a6.

## step:close-loop

One lead is left: the battery's black lead ends on Pad **b7**. Use the **Bridge** tool to join Pad **a7** to Pad **b7**. That closes the loop.

## tip:close-loop

Use the **Bridge** tool to join Pad a7 to Pad b7.

## step:run-it

Press **Run**. The LED should glow. An LED is happy with a current between 5 and 20 mA.

## tip:run-it

Press **Run**. If it does not glow, check that every leg is soldered.

## hint:resistor-not-joined

The red lead must reach the resistor. Solder both of the resistor's legs, then bridge Pad b1 to Pad a1.

## hint:led-not-joined

The resistor and the LED must be joined. Solder the LED's legs, then bridge Pad a5 to Pad a6.

## hint:loop-not-closed

The loop is not closed yet. Bridge Pad a7 to Pad b7, and check that the LED's short leg is soldered.

## hint:led-current

The current through the LED isn't in the safe range yet.

## hint:led-dark

Hardly any current flows. Press **Run**, and check every leg is soldered.

## hint:too-bright

Too much current flows. Select the resistor and choose a bigger value, such as 470 Ω.

## deeper:why-solder

On a breadboard, springy clips hold each leg and join the Holes in a strip. That is quick, but it is not lasting. On a perfboard, melted solder is both the glue and the wire. A joint holds a leg to its Pad for good, and a bridge carries current from one Pad to the next.

Solder is a mix of metals that melts at a low heat. It flows over the copper and sets hard. A good joint is shiny. A dull, lumpy one might not carry current, which is called a dry joint.
