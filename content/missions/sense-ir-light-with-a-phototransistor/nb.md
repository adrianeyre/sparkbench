## title

Registrer IR-lys med en fototransistor

## summary

En IR-fototransistor lar strøm gå gjennom når infrarødt lys treffer den. Bruk en til å tenne en LED når IR-lyset blir borte.

## complete

IR-detektoren din virker. Infrarødt lys på fototransistoren lar strøm gå fra C-benet til E-benet, så C holder seg lav. Kutt det infrarøde lyset, og den slutter å lede. C stiger, og NPN-transistoren slår på LED-en.

## step:add-photo

Sett inn en **IR-fototransistor**. C-benet går til kolonnen der de to motstandene på 10 kΩ møtes. E-benet går ved den svarte ledningen. Trykk på **Kjør**. IR-lyset er sterkt, så LED-en forblir mørk.

## step:cut-the-ir

Velg fototransistoren og skyv **IR-lys** ned til 0,01 mW/cm². LED-en slår seg på.

## tip:cut-the-ir

Velg fototransistoren, og skyv så **IR-lys** ned mens kretsen kjører.

## hint:needs-photo

Dra en **IR-fototransistor** fra skuffen **Deler**.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:photo-not-in-loop

Det går ingen strøm gjennom fototransistoren. C-benet må dele kolonne med de to motstandene på 10 kΩ, og E-benet med den svarte ledningen.

## hint:e-not-to-minus

E-benet på fototransistoren må dele kolonne med den svarte ledningen.

## hint:led-dark

LED-en lyser, men IR-lyset er sterkt. Sjekk benene på fototransistoren.

## hint:led-lit-early

LED-en lyser, men IR-lyset er sterkt. Sjekk benene på fototransistoren.

## hint:led-lit

LED-strømmen er ikke riktig ennå.

## hint:ir-still-bright

LED-en er fortsatt mørk. Velg fototransistoren og skyv **IR-lys** ned til 0,01 mW/cm².

## deeper:invisible-light

Øynene dine kan ikke se infrarødt lys, men en fototransistor kan. Lys på basisområdet lager en strøm, som forsterkes som strømmen inn i basen på en transistor. Den brukes i fjernkontroller, linjesensorer og alarmer med brutt stråle.
