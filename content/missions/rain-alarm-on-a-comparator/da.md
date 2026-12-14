## title

Regnalarm på en komparator

## summary

En komparator holder øje med en regnsensor og tænder en LED, når sensoren bliver våd. To chips kan klare dette job.

## complete

Din regnalarm virker. Komparatoren spørger kun, hvilken indgang der er højest. Når den våde sensor løfter −-indgangen over 4,5 V-referencen, trækkes udgangen lavt, og LED'en lyser. En LM393 eller en LM2903 kunne klare dette job.

## step:add-comparator

En reference på 4,5 V og en regnsensor er klar. Tilføj en **dobbelt komparator**. En **LM393** er en god start. En **LM2903** duer også. Dens forsyningsben (**vcc**) går til den røde ledning og dens **gnd**-ben til den sorte ledning. Dens +-indgang går ved referencen. Dens −-indgang går ved regnsensoren.

## step:add-led

Tilføj en **LED** fra 1 kΩ modstanden til komparatorens udgang. Dens lange ben vender mod modstanden. Tryk på **Kør**. Det er tørt, så LED'en er slukket. Vælg regnsensoren og skub **Fugtighed** op til 80.

## hint:needs-comparator

Træk en dobbelt komparator fra skuffen **Dele**. En LM393 er et godt valg.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:no-power

Komparatorens **vcc**-ben skal dele kolonne med den røde ledning. Dens **gnd**-ben går til den sorte ledning.

## hint:minus-not-on-sensor

Komparatorens −-indgang skal dele kolonne med regnsensorens nederste ben, hvor 10 kΩ modstanden sidder.

## hint:reference-wrong

+-indgangen skal ligge på omkring 4,5 V. Tjek, at den deler kolonne med de to 10 kΩ modstande, der laver referencen.

## hint:led-not-to-output

Modstanden og LED'en skal danne en kæde fra den røde ledning til komparatorens udgang, med LED'ens korte ben ved udgangen.

## hint:led-current

LED'en gør endnu ikke, hvad den skal.

## hint:still-dry

LED'en er mørk. Gør sensoren våd: vælg den og hæv **Fugtighed**, mens Kredsløbet kører.

## deeper:open-collector

Disse komparatorer har en open-collector-udgang. Den kan kun trække ned. Når − er højere end +, forbinder den udgangen med 0 V, og LED'en lyser. Ellers slipper den, og LED'en har ingen vej. Tør er sensoren omkring 40 kΩ, og − ligger nær 1,8 V. Ved 80 % fugtighed falder den til omkring 4 kΩ, og − stiger til omkring 6,4 V.
