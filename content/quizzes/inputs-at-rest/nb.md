## title

Hva leser hver inngang i hvile?

## summary

Tastaturer og inngangsmoduler trekker en ledning én vei når de trykkes. Si hva hver leser i hvile.

## question:keypad-1x4-rest

Et 1×4-tastatur har COM-ledningen på −. Tast 1 har en 10 kΩ pull-up til en 5 V-forsyning. Ingen tast er trykket. Hva er spenningen ved K1?

## explain:keypad-1x4-rest

Uten noen tast trykket kobler ingenting K1 til −. Pull-up-en holder den på 5 V. En trykket tast ville trukket den til 0 V.

## question:keypad-4x4-rest

Et 4×4-tastatur har rad 1 trukket opp til 5 V av en 10 kΩ motstand. Kolonne 1 er på −. Ingen tast er trykket. Hva er spenningen ved R1?

## explain:keypad-4x4-rest

Hver tast er en bryter mellom en rad og en kolonne. Uten noen trykket er rad 1 ikke koblet til kolonne 1. Pull-up-en holder R1 på 5 V.

## question:keypad-3x4-rest

Et 3×4-tastatur har rad 2 trukket opp til 5 V av en 10 kΩ motstand. Kolonne 3 er på −. Ingen tast er trykket. Hva er spenningen ved R2?

## explain:keypad-3x4-rest

En tast kobler raden sin til kolonnen sin bare mens den er trykket. I hvile holder pull-up-en R2 på 5 V. Å trykke på 6-tasten ville trukket den til 0 V.

## question:nav-rest

En 5-veis bryter har COM på −. UP-pinnen har en 10 kΩ pull-up til 5 V. Ingen skyver på den. Hva er spenningen ved UP?

## explain:nav-rest

Å skyve UP kobler pinnen til COM, som er på 0 V. Ingen skyver, så pull-up-en holder pinnen på 5 V.

## question:joystick-centre

En joystickmodul er på en 5 V-forsyning, med stikken i midten. Hva er spenningen ved VRx?

## explain:joystick-centre

Hver akse er et potensiometer med stikken på glideren. I midten er glideren halvveis, så VRx er halvparten av 5 V: 2,5 V.

## question:ad-keypad-rest

Et AD-tastatur er på en 5 V-forsyning. Ingen knapp er trykket. Hva er spenningen ved OUT?

## explain:ad-keypad-rest

OUT er trukket opp til forsyningen gjennom 2 kΩ. Uten noen knapp trykket trekker ingenting den ned, så OUT sitter på 5 V. Hver knapp ville trukket den til en lavere spenning av sin egen.

## question:encoder-rest

En dreieenkoder er på en 5 V-forsyning. Knotten står stille. Hva er spenningen på CLK-pinnen?

## explain:encoder-rest

Enkoderen har en 10 kΩ pull-up på CLK. Mens knotten står stille, trekker ingenting CLK ned, så den leser 5 V.
