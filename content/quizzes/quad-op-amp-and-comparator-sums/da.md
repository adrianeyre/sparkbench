## title

Quad-operationsforstærker- og komparatorsummer

## summary

TL074 følger LM324's regler. LM2903 og LM2901 trækker deres udgange lave.

## question:tl074-follower

Den ene operationsforstærker i en TL074 er en følger. Dens indgang kommer fra 10 kΩ over 20 kΩ på 9 V. Hvad er spændingen på dens udgang (ben 1)?

## explain:tl074-follower

Indgangen er to tredjedele af 9 V: 6 V. Følgeren kopierer den, så udgangen er 6 V.

## question:tl074-gain-load

En operationsforstærker i en TL074 har en forstærkning på 2 og en indgang på 1,5 V. Hvilken strøm løber gennem en belastning på 2,2 kΩ på dens udgang?

## explain:tl074-gain-load

Udgangen er 2 × 1,5 V = 3 V. Belastningen fører 3 V ÷ 2200 Ω, ca. 1,4 mA.

## question:lm2903-plus

En LM2903's +-indgang kommer fra 10 kΩ over 4,7 kΩ, på 9 V. Hvad er spændingen på dens +-indgang?

## explain:lm2903-plus

4,7 kΩ får 4,7 ÷ 14,7 af 9 V, hvilket er ca. 2,9 V.

## question:lm2903-led

LM2903's +-indgang (2,9 V) er under dens −-indgang (4,5 V), så dens udgang trækker lavt. En gul LED og 1 kΩ hænger fra +9 V til udgangen. Hvilken strøm løber gennem LED'en?

## explain:lm2903-led

En lav udgang virker som en kontakt til −. Modstanden får ca. 9 − 1,8 = 7,2 V, så 7,2 V ÷ 1000 Ω er ca. 7,2 mA.

## question:lm2901-led

En LM2901 er sat op på samme måde, med sin grønne LED på 470 Ω. Dens udgang trækker lavt. Hvilken strøm løber gennem LED'en?

## explain:lm2901-led

Modstanden får ca. 9 − 2 = 7 V, så 7 V ÷ 470 Ω er ca. 15 mA.

## question:lm2901-resistor

Med LM2901's udgang lav, hvad er spændingen over LED'ens modstand på 470 Ω?

## explain:lm2901-resistor

Den grønne LED tager ca. 2 V af de 9 V, og den lave udgang tager næsten ingenting. Modstanden får ca. 7 V.
