## title

Välj en grind med tre ingångar

## summary

En AND med tre ingångar tänder en lysdiod bara när alla tre knapparna hålls ner.

## complete

AND med 3 ingångar behöver alla tre knapparna. Håll bara ner två så förblir lysdioden mörk. 74HC10 (NAND) och 74HC27 (NOR) har också tre ingångar, men de svarar annorlunda.

## step:add-chip

Tre **tryckknappar** och deras 10 kΩ-motstånd är klara. Lägg till ett grindchip med tre ingångar över det mittersta gapet. Det här uppdraget använder AND-varianten, 74HC11. 74HC10 och 74HC27 hör till samma grupp.

## step:add-led

Lägg till ett 330 Ω **motstånd** och en grön **lysdiod** från chipets utgång till −-sidan. Tryck på **Kör** och håll ner alla tre knapparna. Lysdioden tänds.

## hint:needs-gate

Dra chipet med 3-ingångsgrinden från lådan **Delar** till det mittersta gapet.

## hint:short-circuit

Plussidan och minussidan är kopplade direkt. Ta bort kabeln som kopplar ihop dem.

## hint:needs-led

Dra en LED från lådan **Delar**.

## hint:led-off-when-it-should-be-on

Lysdioden är släckt. Håll ner alla tre knapparna och kontrollera att chipet är AND-varianten (74HC11).

## deeper:wider

En grind med fler ingångar ställer bara fler frågor. NAND med 3 ingångar är låg bara när alla tre är höga. NOR med 3 ingångar är hög bara när alla tre är låga.
