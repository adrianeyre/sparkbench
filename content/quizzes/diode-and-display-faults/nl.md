## title

Dioden en displays met fouten

## summary

Elke schakeling zou moeten werken, maar er is één ding fout. Zoek het.

## question:guard-1n4007

Een 1N4007-diode beschermt deze led, maar de led blijft donker. Wat is er fout?

## hint:guard-1n4007

Kijk naar de streep op de diode. Welke kant moet hij op wijzen?

## explain:guard-1n4007

De 1N4007 zit verkeerd om, dus hij blokkeert de stroom. De streep (de kathode) moet naar de led wijzen, weg van de batterij.

## question:guard-bat85

Een BAT85 Schottky-diode voedt deze led, maar de led blijft donker. Wat is er fout?

## hint:guard-bat85

Een Schottky-diode is nog steeds een diode. Welke kant wijst zijn streep op?

## explain:guard-bat85

De BAT85 is omgedraaid, dus hij blokkeert de stroom. Draai hem terug en de led gaat branden.

## question:zener-backwards

Een Zenerdiode van 5,1 V zou 5,1 V voor de led moeten vasthouden, maar de led blijft donker. Wat is er fout?

## hint:zener-backwards

Een Zener houdt zijn spanning alleen vast als hij omgekeerd staat: streep naar +.

## explain:zener-backwards

De Zener zit verkeerd om. In doorlaatrichting gedraagt hij zich als een gewone diode en houdt hij maar 0,7 V vast, wat te weinig is voor de led. Omgekeerd houdt hij 5,1 V vast.

## question:anode-common-to-minus

Segment a van een display met gemeenschappelijke anode en een led staan in serie, en beide zouden moeten gloeien, maar ze blijven donker. Wat is er fout?

## hint:anode-common-to-minus

Waar hoort het gemeenschappelijke pootje van een display met gemeenschappelijke anode heen?

## explain:anode-common-to-minus

Het gemeenschappelijke pootje zit op −, maar een display met gemeenschappelijke anode heeft het op + nodig. Dan licht elk segment op als het via zijn weerstand naar − getrokken wordt.

## question:rgb-common-to-minus

Het rode pootje van een rgb-led met gemeenschappelijke anode en een led staan in serie, en beide zouden moeten gloeien, maar ze blijven donker. Wat is er fout?

## hint:rgb-common-to-minus

Waar hoort het gemeenschappelijke pootje van een rgb-led met gemeenschappelijke anode heen?

## explain:rgb-common-to-minus

Het gemeenschappelijke pootje zit op −, maar een led met gemeenschappelijke anode heeft het op + nodig. Met beide uiteinden op − kan er geen stroom lopen.

## question:bar-loose

Een segment van een led-staafdiagram en een led staan in serie, en beide zouden moeten gloeien, maar ze blijven donker. Wat is er fout?

## hint:bar-loose

Controleer of elk pootje van het brandende segment een kolom deelt met een draad.

## explain:bar-loose

Het kathodepootje van het segment zit in een eigen kolom. Niets verbindt het met de led, dus er kan geen stroom door het segment lopen.

## question:bridge-ac-open

Een bruggelijkrichter zou de led moeten laten branden, maar de led blijft donker. Wat is er fout?

## hint:bridge-ac-open

Kijk naar de twee ~-pootjes van de brug.

## explain:bridge-ac-open

Eén ~-pootje van de brug is niet met de voeding verbonden. De brug heeft beide ~-pootjes aangesloten nodig, anders kan er geen stroom doorheen lopen.
