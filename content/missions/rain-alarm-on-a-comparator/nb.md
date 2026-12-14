## title

Regnalarm med en komparator

## summary

En komparator overvåker en regnsensor og tenner en LED når sensoren blir våt. To brikker kan gjøre denne jobben.

## complete

Regnalarmen din fungerer. Komparatoren spør bare hvilken inngang som er høyest. Når den våte sensoren løfter −-inngangen over 4,5 V-referansen, trekkes utgangen lavt, og LED-en lyser. En LM393 eller en LM2903 kunne gjort denne jobben.

## step:add-comparator

En referanse på 4,5 V og en regnsensor er klare. Legg til en **dobbel komparator**. En **LM393** er en god start. En **LM2903** går også an. Forsyningspinnen (**vcc**) går til den røde ledningen og **gnd**-pinnen til den svarte ledningen. +-inngangen går ved referansen. −-inngangen går ved regnsensoren.

## step:add-led

Legg til en **LED** fra 1 kΩ motstanden til utgangen på komparatoren. Det lange benet vender mot motstanden. Trykk på **Kjør**. Det er tørt, så LED-en er av. Velg regnsensoren og skyv **Fuktighet** opp til 80.

## hint:needs-comparator

Dra en dobbel komparator fra skuffen **Deler**. En LM393 er et godt valg.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:no-power

**vcc**-pinnen på komparatoren må dele kolonne med den røde ledningen. **gnd**-pinnen går til den svarte ledningen.

## hint:minus-not-on-sensor

−-inngangen på komparatoren må dele kolonne med det nederste benet på regnsensoren, der 10 kΩ motstanden sitter.

## hint:reference-wrong

+-inngangen skal ligge på omtrent 4,5 V. Sjekk at den deler kolonne med de to 10 kΩ motstandene som lager referansen.

## hint:led-not-to-output

Motstanden og LED-en må lage en kjede fra den røde ledningen til utgangen på komparatoren, med det korte benet på LED-en ved utgangen.

## hint:led-current

LED-en gjør ikke det den skal ennå.

## hint:still-dry

LED-en er mørk. Gjør sensoren våt: velg den og hev **Fuktighet** mens Kretsen kjører.

## deeper:open-collector

Disse komparatorene har en open-collector-utgang. Den kan bare trekke ned. Når − er høyere enn +, kobler den utgangen til 0 V, og LED-en lyser. Ellers slipper den, og LED-en har ingen vei. Tørr er sensoren omtrent 40 kΩ, og − ligger nær 1,8 V. Ved 80 % fuktighet synker den til omtrent 4 kΩ, og − stiger til omtrent 6,4 V.
