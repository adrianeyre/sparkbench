## title

Velg en optokobler

## summary

En optokobler sender et signal med lys, så det er ingen ledning mellom de to sidene.

## complete

Knappen tente en bitteliten LED inni brikken. Lyset slo på en transistor på den andre siden, som tente LED-en din. TLP521, LTV817, 4N25 og 4N35 gjør alle dette. 4N25 og 4N35 har seks pinner, så sjekk hvor utgangspinnene sitter.

## step:add-chip

En **trykknapp** og en 1 kΩ-motstand er klare på inngangssiden. Legg til en **optokobler**-brikke over det midterste gapet, ved siden av dem. Hvilken som helst går: en TLP521, en LTV817, en 4N25 eller en 4N35.

## step:add-led

Legg til en 1 kΩ **motstand** og en grønn **LED** fra +-siden til brikkens utgang. Trykk på **Kjør** og hold knappen med **Trykk og hold**. LED-en lyser.

## hint:needs-chip

Dra optokobler-brikken fra skuffen **Deler** til det midterste gapet.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:needs-led

Dra en LED fra skuffen **Deler**.

## hint:led-off-when-pressed

LED-en er av. Hold knappen, og sjekk at LED-ens korte ben kobles til brikkens utgangspinne.

## deeper:isolation

De to sidene av en optokobler er **isolerte**: bare lys krysser gapet. Det hindrer en støyende eller høyspent side i å skade en følsom en. 4N35 slipper gjennom mer strøm enn 4N25, for samme inngangsstrøm.
