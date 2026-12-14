## title

Velg en piezoskive

## summary

En piezoskive trenger nesten ingen strøm. En 555-timer kan drive en piezodiskant eller en stor piezoskive uten noen transistor i det hele tatt.

## complete

Begge skivene lager lyd fra utgangen på timeren. En piezoskive er en krystall som bøyer seg når spenningen endrer seg, så den tar nesten ingen strøm. Den store skiven har mer krystall og gir en dypere, kraftigere tone enn diskanten.

## step:add-piezo

555-timeren er klar. Sett inn en **piezoskive** fra utgangen på timeren (pinne 3) til −-skinnen. En **piezodiskant** er en god start. Trykk på **Kjør**.

## step:add-second

Sett inn en **stor piezoskive** ved siden av den første, med bena i de samme to kolonnene. Begge skivene deler signalet fra timeren. Trykk på **Kjør**.

## hint:needs-piezo

Dra en **piezoskive**, for eksempel en piezodiskant, fra skuffen **Deler**.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:piezo-not-on-output

+-benet på skiven må dele kolonne med pinne 3 på timeren.

## hint:piezo-not-to-minus

−-benet på skiven må gå til −-skinnen.

## hint:keep-running

La kretsen gå litt lenger.

## hint:no-sound

Skiven får aldri en høy spenning. Sjekk at den sitter på pinne 3.

## hint:stuck-on

Spenningen på skiven synker aldri. Sjekk kondensatoren til timeren.

## hint:needs-second

Dra en andre **piezoskive** fra skuffen **Deler**.

## hint:discs-not-parallel

De to skivene må dele de samme to kolonnene.

## hint:second-not-to-minus

−-benet på den andre skiven må også nå −-skinnen.

## deeper:a-tiny-capacitor

En piezoskive oppfører seg som en liten kondensator som også bøyer seg. Den store skiven har omtrent 60 nF og diskanten mindre. 555-en lader og tømmer denne kapasitansen, så det går bare en bitteliten strøm. Det er derfor det ikke trengs noen transistor.
