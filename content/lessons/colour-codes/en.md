## title

Resistor colour codes

## summary

How to read a resistor's value from the coloured bands on its body.

## overview

Resistors are too small to print numbers on, so they use coloured bands. Each colour stands for a digit:

- Black 0, brown 1, red 2, orange 3, yellow 4
- Green 5, blue 6, violet 7, grey 8, white 9

On a four-band resistor, read from the end without the gold or silver band.

1. The first band is the first digit.
2. The second band is the second digit.
3. The third band says how many zeros to add.
4. The last band (gold or silver) is the tolerance: how close to its value the resistor is.

## components

- **Battery**: gives a 9 V push.
- **Resistor**: 4.7 kΩ, with yellow, violet and red bands.
- **LED**: glows dimly with this much resistance.

## circuit

Look closely at the resistor on the Bench. Its bands are yellow, violet, red and gold.

Change the **Resistance** and watch the bands change on the Bench. Try 470 Ω: the third band turns brown. Press **Run** to see how bright the LED is with each value.

## maths

Yellow is 4 and violet is 7, so the digits are 47. Red is 2, so add two zeros:

$$ R = 47 × 100 = 4700 $$

That is 4700 Ω, or 4.7 kΩ. For 470 Ω, the third band is brown (one zero):

$$ R = 47 × 10 = 470 $$

## deeper:tolerance-band

A gold band means the real value is within 5% of the label. So a 4.7 kΩ resistor could be anywhere from about 4465 Ω to 4935 Ω. Silver means 10%. Precise resistors have five bands: three digits, a multiplier and a tolerance, often brown (1%).

Standard values come in series like E12, which has 12 values per decade: 1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8 and 8.2. Each one is about 20% bigger than the last, so with 10% tolerance there are no gaps.
