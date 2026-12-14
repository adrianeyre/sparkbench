<!-- Mission 318. Words only: the circuit and checks are in measure-from-a-ground.json. -->

## title

Measure from a ground

## summary

Every voltage is measured from somewhere. A Ground marks that 0 V point. Add one, then read the middle of a divider.

## complete

You marked the − rail as the 0 V point, and the middle of the divider reads half of the battery’s voltage. A Ground has one connection and no effect on the current. It only says: measure from here. Every other voltage in a circuit means this much above the ground.

## step:add-ground

Two 10 kΩ resistors make a divider. Add a **Ground** and put its one Pin in the column of the black wire (the − rail). That is now the 0 V point.

## step:read-middle

Press **Run**. The middle of the two resistors is at half of 9 V above the ground. Use **Measure** on the middle to see it.

## tip:read-middle

Press **Run**, then measure the middle of the two resistors.

## hint:needs-ground

Drag a **Ground** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:ground-not-on-minus

The Ground’s Pin must share a column with the black wire.

## hint:middle-not-half

Press **Run**. The middle should sit at about 4.5 V above the ground.

## deeper:why-ground

A voltage is a difference between two points, so you need a point to compare with. Ground is that point, called 0 V. In a battery circuit it is almost always the − side. Then the + side is 9 V above it, and the middle of an equal divider is half of that:

$$ V = 9 V × 10 kΩ / (10 kΩ + 10 kΩ) = 4.5 V $$
