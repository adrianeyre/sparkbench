## title

Vælg en binær tæller

## summary

En binær tæller tæller et urs slag og viser tallet på fire LED'er.

## complete

Tælleren lagde en til ved hvert slag. De fire LED'er viser tallet binært, 1, 2, 4 og 8. 74HC393, 74HCT393 og 74LS393 tæller alle på samme måde.

## step:add-chip

En 555-timer laver et langsomt ur, omkring to slag i sekundet. Tilføj en **binær tæller**-chip hen over midterkløften, ved siden af. Hvilken som helst duer: en 74HC393, en 74HCT393 eller en 74LS393.

## step:add-leds

Tilføj de fire **LED'er**, hver med sin 330 Ω-**modstand**, fra tællerens fire udgange til −-siden. Tryk på **Kør**. Den grønne LED, den laveste bit, blinker ved hvert slag. De andre blinker langsommere.

## hint:needs-chip

Træk tællerchippen fra skuffen **Dele** til midterkløften.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:needs-leds

Træk fire LED'er fra skuffen **Dele**.

## hint:keep-running

Lad den køre et par sekunder for at se LED'erne blinke.

## hint:never-on

En LED er ikke tændt endnu. Tjek, hvilken vej hver LED vender.

## hint:never-off

En LED bliver ved med at lyse. Tjek, at hver især er forbundet til sin egen tællerudgang.

## deeper:binary

Hver udgang skifter med halv hastighed af den før. Læs LED'erne som 1, 2, 4 og 8, så tæller mønstret fra 0 til 15 og starter så forfra.
