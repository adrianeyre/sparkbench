## title

Drivers en motoren met een fout

## summary

Elke schakeling zou moeten werken, maar er is één ding mis. Zoek het.

## question:kicker-flyback

Een transistor zou deze solenoïde van 5 V moeten afvuren als hij inschakelt, maar de schakeling sluit kort. Wat is er mis?

## hint:kicker-flyback

Kijk naar de diode over de solenoïde. Welke kant moet zijn streep op wijzen?

## explain:kicker-flyback

De diode zit verkeerd om. Zijn streep moet naar + wijzen, zodat hij alleen geleidt als de spoel terugslaat. Omgedraaid verbindt hij + met de transistor en sluit hij de voeding kort.

## question:sn754410-enable

Deze SN754410 zou de motor moeten laten draaien, maar de motor staat stil. De schakelaar staat aan. Wat is er mis?

## hint:sn754410-enable

Een brug heeft zijn enable-pin hoog nodig voordat hij de motor aandrijft.

## explain:sn754410-enable

Pin 1, de enable-pin, is niet met + verbonden. Met enable laag blijven de uitgangen van de chip uit, wat de ingangen ook zeggen.

## question:tb6612-standby

Deze TB6612FNG zou de motor moeten laten draaien, maar de motor staat stil. Wat is er mis?

## hint:tb6612-standby

De TB6612FNG heeft een pin die de hele chip aan- of uitzet.

## explain:tb6612-standby

STBY, de standby-pin, is niet met + verbonden. De chip blijft slapen tot STBY hoog gaat, dus de motor krijgt niets.

## question:l298n-ground

Deze L298N-module zou de motor moeten laten draaien, maar er gebeurt niets. Wat is er mis?

## hint:l298n-ground

Een drivermodule heeft een weg terug nodig naar de −-kant van de voeding.

## explain:l298n-ground

De GND-pin van de module is niet met de −-rail verbonden. Zonder massa kan er geen stroom door de module lopen, dus de motor draait niet.

## question:uln2803-ground

Een ULN2803 zou de led moeten laten branden en de solenoïde moeten aantrekken, maar beide blijven uit. Wat is er mis?

## hint:uln2803-ground

De chip trekt zijn uitgangen omlaag. Waar gaat die stroom naartoe?

## explain:uln2803-ground

Pin 9, de massa van de chip, is niet met − verbonden. Elke uitgangsschakelaar eindigt bij die pin, dus niets kan stroom opnemen.

## question:uln2003-led-backwards

Een ULN2003-array zou deze rode led moeten laten branden, maar de led blijft donker. Wat is er mis?

## hint:uln2003-led-backwards

Kijk naar de pootjes van de led. Welke kant gaat de stroom erdoor?

## explain:uln2003-led-backwards

De led zit verkeerd om. Zijn lange pootje (de anode) moet naar de +-kant wijzen en zijn korte pootje naar de uitgang van de chip.
