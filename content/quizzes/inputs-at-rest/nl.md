## title

Wat leest elke ingang in rust?

## summary

Toetsenborden en ingangsmodules trekken een draad één kant op als ze worden ingedrukt. Zeg wat elk in rust leest.

## question:keypad-1x4-rest

Een 1×4-toetsenbord heeft zijn COM-draad op −. Toets 1 heeft een pull-up van 10 kΩ naar een voeding van 5 V. Er is geen toets ingedrukt. Wat is de spanning op K1?

## explain:keypad-1x4-rest

Zonder ingedrukte toets verbindt niets K1 met −. De pull-up houdt hem op 5 V. Een ingedrukte toets zou hem naar 0 V trekken.

## question:keypad-4x4-rest

Een 4×4-toetsenbord heeft rij 1 via een weerstand van 10 kΩ omhooggetrokken naar 5 V. Kolom 1 zit op −. Er is geen toets ingedrukt. Wat is de spanning op R1?

## explain:keypad-4x4-rest

Elke toets is een schakelaar tussen een rij en een kolom. Als er geen is ingedrukt, is rij 1 niet verbonden met kolom 1. De pull-up houdt R1 op 5 V.

## question:keypad-3x4-rest

Een 3×4-toetsenbord heeft rij 2 via een weerstand van 10 kΩ omhooggetrokken naar 5 V. Kolom 3 zit op −. Er is geen toets ingedrukt. Wat is de spanning op R2?

## explain:keypad-3x4-rest

Een toets verbindt zijn rij met zijn kolom alleen zolang hij is ingedrukt. In rust houdt de pull-up R2 op 5 V. Het indrukken van toets 6 zou hem naar 0 V trekken.

## question:nav-rest

Een 5-wegschakelaar heeft COM op −. Zijn UP-pin heeft een pull-up van 10 kΩ naar 5 V. Niemand duwt erop. Wat is de spanning op UP?

## explain:nav-rest

Duwen op UP verbindt zijn pin met COM, die op 0 V zit. Niemand duwt, dus de pull-up houdt de pin op 5 V.

## question:joystick-centre

Een joystickmodule zit op een voeding van 5 V, met de stick in het midden. Wat is de spanning op VRx?

## explain:joystick-centre

Elke as is een potentiometer met de stick op de loper. In het midden staat de loper halverwege, dus VRx is de helft van 5 V: 2,5 V.

## question:ad-keypad-rest

Een AD-toetsenbord zit op een voeding van 5 V. Er is geen knop ingedrukt. Wat is de spanning op OUT?

## explain:ad-keypad-rest

OUT wordt via 2 kΩ omhooggetrokken naar de voeding. Zonder ingedrukte knop trekt niets hem omlaag, dus OUT zit op 5 V. Elke knop zou hem naar een eigen lagere spanning trekken.

## question:encoder-rest

Een draaiencoder zit op een voeding van 5 V. Zijn knop staat stil. Wat is de spanning op zijn CLK-pin?

## explain:encoder-rest

De encoder heeft een pull-up van 10 kΩ op CLK. Zolang de knop stilstaat, trekt niets CLK omlaag, dus hij leest 5 V.
