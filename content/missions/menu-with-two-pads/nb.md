## title

Meny med to paneler

## summary

En 5-veis bryter bruker en pinne for hver vei. Et AD-tastatur legger fem knapper på én analog pinne.

## complete

Kortet navnga hver knapp du trykket på. 5-veis bryteren trengte fem pinner og en felles ledning. AD-tastaturet trengte bare én pinne: hver knapp lager sin egen spenning, og kortet skiller dem fra hverandre på avlesningen.

## step:add-ad

Et **mikrokontroller**-kort med en gul LED er allerede satt opp. Legg til et **AD-tastatur**. Koble OUT-pinnen til pinne A0 på kortet, **+**-pinnen til 5V-pinnen og GND-pinnen til den svarte ledningen. Trykk på **Kjør**, velg tastaturet og trykk på **Knapp 3**.

## step:add-nav

Legg til en **5-veis navigasjonsbryter**. Koble COM-pinnen til den svarte ledningen. Koble pinnene UP, DWN, LFT, RHT og MID til pinne 2, 3, 4, 5 og 6 på kortet. Trykk på **Kjør**, velg bryteren og bruk **Skyv opp**.

## hint:needs-ad

Dra et **AD-tastatur** fra skuffen **Deler** over på benken.

## hint:out-not-on-a0

OUT-pinnen på tastaturet må kobles til pinne A0 på kortet.

## hint:vcc-not-on-5v

+-pinnen på tastaturet må kobles til 5V-pinnen på kortet.

## hint:ad-gnd-not-to-minus

GND-pinnen på tastaturet må kobles til den svarte ledningen.

## hint:button-not-seen

Kortet har ikke sett “Button 3”. Trykk på **Kjør**, velg så tastaturet og trykk på **Knapp 3**.

## hint:needs-nav

Dra en **5-veis navigasjonsbryter** fra skuffen **Deler** over på benken.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:com-not-to-minus

COM-pinnen på bryteren må kobles til den svarte ledningen.

## hint:up-not-on-pin

UP-pinnen på bryteren må kobles til pinne 2 på kortet.

## hint:mid-not-on-pin

MID-pinnen på bryteren må kobles til pinne 6 på kortet.

## hint:up-not-seen

Kortet har ikke sett “Up”. Trykk på **Kjør**, velg så bryteren og bruk **Skyv opp**.

## deeper:ladder-of-voltages

Inni AD-tastaturet sitter en rekke motstander mellom forsyningen og OUT-pinnen. Hver knapp tapper rekken på et ulikt sted, så hver lager sin egen spenning. Én analog pinne kan skille fem knapper fra hverandre. Prisen er at to knapper som trykkes samtidig, gir en uklar avlesning.
