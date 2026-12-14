<!-- Mission 88. Words only: the circuit and checks are in watts-and-heat.json. -->

## title

Watts and heat

## summary

Every resistor turns power into heat. Work out how much, and share it between two.

## complete

You worked with power. Each 100 Ω resistor takes 50 mA at 5 V, which is 0.25 W of heat. Two side by side draw twice the current, so the USB supply gives twice the power, but each resistor still gets only 0.25 W.

## step:add-first

The USB supply gives 5 V. Add a **resistor** from + to − and set it to 100 Ω. Press **Run** and read its current.

## step:add-second

Add a second 100 Ω **resistor** from + to −, beside the first. Press **Run**. Each one gets the same current as before.

## hint:needs-100

Add a resistor and set its **Resistance** to 100 Ω.

## hint:short-circuit

The + and − rails are joined directly. Remove the Wire that joins them.

## hint:100-not-across

The 100 Ω resistor must go straight from the + rail to the − rail.

## hint:current-100

The current should be about 50 mA. Is the resistor 100 Ω?

## hint:needs-second-100

Add a second resistor and set it to 100 Ω too.

## hint:not-side-by-side

Both 100 Ω resistors must go from + to −, side by side.

## hint:current-each

Each 100 Ω resistor should take about 50 mA.

## deeper:p-equals-v-times-i

Power is voltage times current:

$$ P = V × I = 5 × 0.05 = 0.25 W $$

These resistors are rated at 0.5 W, so each runs at half its limit. A 10 Ω resistor would take 2.5 W and burn. When you pick a resistor, check its power as well as its value.
