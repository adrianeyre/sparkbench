## title

Välj en Schmitt-inverterare

## summary

Vilken Schmitt-inverterare som helst, ett motstånd och en kondensator ger en jämn blinkare.

## complete

Schmitt-inverteraren gör en klocka. Kondensatorn laddas genom motståndet tills grinden vänder, och töms sedan genom det tills grinden vänder tillbaka. 74HCT14, 74LS14 och CD40106 gör alla detta.

## step:add-chip

En gul **LED** står redo på grindens utgång. Lägg till ett **Schmitt-inverterare**-chip över mittgapet, vid lysdioden. Vilket som helst går: en 74HCT14, en 74LS14 eller en CD40106.

## step:add-timing

Lägg till ett 47 kΩ **motstånd** från grindens utgång tillbaka till dess ingång. Lägg sedan till en 10 µF **kondensator** från ingången till minussidan, med dess +-ben på ingången. Tryck på **Kör** och se lysdioden blinka.

## hint:needs-gate

Dra Schmitt-inverterar-chippet från lådan **Delar** till mittgapet.

## hint:short-circuit

Plussidan och minussidan är ihopkopplade direkt. Ta bort kabeln som kopplar ihop dem.

## hint:needs-resistor

Dra ett motstånd från lådan **Delar**.

## hint:needs-capacitor

Dra en kondensator från lådan **Delar**.

## hint:cap-not-on-input

Kondensatorns +-ben måste kopplas till grindens ingång (stift 1).

## hint:cap-minus

Kondensatorns −-ben måste kopplas till minussidan.

## hint:keep-running

Låt den gå ett par sekunder så att du kan se den blinka.

## hint:never-on

Lysdioden har inte tänts än. Kolla åt vilket håll den sitter och att chippet har ström.

## hint:never-off

Lysdioden förblir tänd. Är kondensatorn inställd på 10 µF och motståndet på 47 kΩ, och kopplar motståndet ihop utgången med ingången?

## deeper:hysteresis

Varje Schmitt-grind har två växlingsnivåer, med ett gap mellan dem. Det gapet hindrar utgången från att fladdra. Det är det som låter en grind, ett motstånd och en kondensator göra en ren puls. Större värden ger en långsammare blinkning.
