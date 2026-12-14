## title

Velg en binærteller

## summary

En binærteller teller taktene fra en klokke og viser tallet på fire LED-er.

## complete

Telleren la til én ved hvert slag. De fire LED-ene viser tallet binært, 1, 2, 4 og 8. 74HC393, 74HCT393 og 74LS393 teller alle på samme måte.

## step:add-chip

En 555-timer lager en langsom klokke, omtrent to slag i sekundet. Legg til en **binærteller**-brikke over midtgapet, ved siden av. Hvilken som helst duger: en 74HC393, en 74HCT393 eller en 74LS393.

## step:add-leds

Legg til de fire **LED-ene**, hver med sin 330 Ω-**motstand**, fra de fire utgangene på telleren til −-siden. Trykk på **Kjør**. Den grønne LED-en, den laveste biten, blinker ved hvert slag. De andre blinker saktere.

## hint:needs-chip

Dra tellerbrikken fra skuffen **Deler** til midtgapet.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:needs-leds

Dra fire LED-er fra skuffen **Deler**.

## hint:keep-running

La den gå noen sekunder for å se LED-ene blinke.

## hint:never-on

En LED har ikke slått seg på. Sjekk hvilken vei hver LED vender.

## hint:never-off

En LED blir stående på. Sjekk at hver av dem er koblet til sin egen utgang på telleren.

## deeper:binary

Hver utgang snur med halv fart av den før. Les LED-ene som 1, 2, 4 og 8, så teller mønsteret fra 0 til 15 og begynner så på nytt.
