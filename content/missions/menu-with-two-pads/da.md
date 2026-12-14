## title

Menu med to paneler

## summary

En 5-vejs kontakt bruger et ben til hver retning. Et AD-tastatur lægger fem knapper på ét analogt ben.

## complete

Boardet navngav hver knap, du trykkede på. 5-vejs kontakten brugte fem ben og en fælles ledning. AD-tastaturet brugte kun ét ben: hver knap giver sin egen spænding, og boardet kender dem fra hinanden på aflæsningen.

## step:add-ad

Et **mikrocontroller**-board med en gul LED er allerede sat op. Tilføj et **AD-tastatur**. Forbind dets OUT-ben til boardets A0-ben, dets **+**-ben til 5V-benet og dets GND-ben til den sorte ledning. Tryk på **Kør**, vælg tastaturet og tryk på **Knap 3**.

## step:add-nav

Tilføj en **5-vejs navigationskontakt**. Forbind dens COM-ben til den sorte ledning. Forbind dens UP-, DWN-, LFT-, RHT- og MID-ben til boardets ben 2, 3, 4, 5 og 6. Tryk på **Kør**, vælg kontakten og skub **Skub op**.

## hint:needs-ad

Træk et **AD-tastatur** fra skuffen **Dele** over på værkbænken.

## hint:out-not-on-a0

Tastaturets OUT-ben skal forbindes til boardets A0-ben.

## hint:vcc-not-on-5v

Tastaturets +-ben skal forbindes til boardets 5V-ben.

## hint:ad-gnd-not-to-minus

Tastaturets GND-ben skal forbindes til den sorte ledning.

## hint:button-not-seen

Boardet har ikke set “Button 3”. Tryk på **Kør**, vælg derefter tastaturet og tryk på **Knap 3**.

## hint:needs-nav

Træk en **5-vejs navigationskontakt** fra skuffen **Dele** over på værkbænken.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:com-not-to-minus

Kontaktens COM-ben skal forbindes til den sorte ledning.

## hint:up-not-on-pin

Kontaktens UP-ben skal forbindes til boardets ben 2.

## hint:mid-not-on-pin

Kontaktens MID-ben skal forbindes til boardets ben 6.

## hint:up-not-seen

Boardet har ikke set “Up”. Tryk på **Kør**, vælg derefter kontakten og skub **Skub op**.

## deeper:ladder-of-voltages

Inde i AD-tastaturet sidder en række modstande mellem forsyningen og OUT-benet. Hver knap tapper rækken et forskelligt sted, så hver giver sin egen spænding. Ét analogt ben kan kende fem knapper fra hinanden. Prisen er, at to knapper, der trykkes samtidig, giver en uklar aflæsning.
