## title

Summer med quad-operasjonsforsterker og komparator

## summary

TL074 følger reglene til LM324. LM2903 og LM2901 trekker utgangene lavt.

## question:tl074-follower

Én operasjonsforsterker i en TL074 er en følger. Inngangen kommer fra 10 kΩ over 20 kΩ på 9 V. Hva er spenningen på utgangen (pinne 1)?

## explain:tl074-follower

Inngangen er to tredeler av 9 V: 6 V. Følgeren kopierer den, så utgangen er 6 V.

## question:tl074-gain-load

En operasjonsforsterker i en TL074 har en forsterkning på 2 og en inngang på 1,5 V. Hvilken strøm går gjennom en last på 2,2 kΩ på utgangen?

## explain:tl074-gain-load

Utgangen er 2 × 1,5 V = 3 V. Lasten fører 3 V ÷ 2200 Ω, omtrent 1,4 mA.

## question:lm2903-plus

+-inngangen på en LM2903 kommer fra 10 kΩ over 4,7 kΩ, på 9 V. Hva er spenningen på +-inngangen?

## explain:lm2903-plus

4,7 kΩ får 4,7 ÷ 14,7 av 9 V, som er omtrent 2,9 V.

## question:lm2903-led

+-inngangen på LM2903 (2,9 V) er under −-inngangen (4,5 V), så utgangen trekker lavt. En gul LED og 1 kΩ henger fra +9 V til utgangen. Hvilken strøm går gjennom LED-en?

## explain:lm2903-led

En lav utgang virker som en bryter til −. Motstanden får omtrent 9 − 1,8 = 7,2 V, så 7,2 V ÷ 1000 Ω er omtrent 7,2 mA.

## question:lm2901-led

En LM2901 er koblet på samme måte, med den grønne LED-en på 470 Ω. Utgangen trekker lavt. Hvilken strøm går gjennom LED-en?

## explain:lm2901-led

Motstanden får omtrent 9 − 2 = 7 V, så 7 V ÷ 470 Ω er omtrent 15 mA.

## question:lm2901-resistor

Når utgangen på LM2901 er lav, hva er spenningen over motstanden på 470 Ω til LED-en?

## explain:lm2901-resistor

Den grønne LED-en tar omtrent 2 V av de 9 V, og den lave utgangen tar nesten ingenting. Motstanden får omtrent 7 V.
