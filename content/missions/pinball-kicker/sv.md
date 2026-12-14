## title

Flipperkick

## summary

En knapp och en transistor avfyrar en 5 V-solenoid, som kickern i ett flipperspel. En diod håller transistorn säker.

## complete

Solenoiden är en spole med en metallkolv. Ström genom spolen drar in kolven med ett klick. När du släpper sparkar spolen upp en spänningstopp. Dioden ger toppen en väg runt spolen, så transistorn skadas inte.

## step:add-solenoid

Lägg till en **solenoid**. En **5 V**-modell passar det här batteriet. Ett ben går vid den röda kabeln. Det andra går vid transistorns kollektor (C). Tryck på **Kör**, markera knappen och använd **Tryck och håll**: solenoiden drar in.

## step:add-flyback

Lägg till en **diod** över solenoiden, med dess rand mot den röda kabeln. Den fångar toppen när solenoiden släpper.

## hint:needs-solenoid

Dra en **solenoid** från lådan **Delar**.

## hint:solenoid-not-to-plus

Ett ben på solenoiden måste dela kolumn med den röda kabeln.

## hint:solenoid-not-on-collector

Det andra benet på solenoiden måste dela kolumn med transistorns kollektor (C).

## hint:solenoid-current

Solenoiden får inte rätt ström än.

## hint:solenoid-off

Solenoiden står still. Markera knappen och använd **Tryck och håll**.

## hint:diode-not-on-coil

Diodens släta ände måste kopplas till solenoidens ben vid transistorn.

## hint:diode-not-to-plus

Diodens randiga ände måste nå den röda kabeln.

## deeper:plunger-force

En solenoids drag växer med strömmen och antalet varv tråd. En 5 V-solenoid som den här tar ungefär 200 mA. En 12 V-modell har fler varv tunnare tråd, så den drar hårdare från en högre matning.
