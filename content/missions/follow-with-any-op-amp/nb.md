## title

Følg med en hvilken som helst operasjonsforsterker

## summary

Mange enkle operasjonsforsterkere gjør samme jobb. Bruk hvilken som helst for å kopiere spenningen fra en knott og tenne en LED.

## complete

Følgeren din virker. Operasjonsforsterkeren kopierer knottens spenning til utgangen, og LED-en henter strømmen fra operasjonsforsterkeren, ikke fra knotten. En 741, en TL071, en OP07 eller en CA3140 ville alle gjort denne jobben.

## step:add-op-amp

Legg til en enkelt **operasjonsforsterker**. Den klassiske **741** er en god start. En **TL071**, **OP07** eller **CA3140** går også. Dens +inngang settes ved knottens midterste ben. Legg så til en **Ledning** fra utgangen til −inngangen. Det er **tilbakekobling**. Trykk på **Kjør**. Utgangen kopierer knotten: omtrent 4,5 V.

## step:add-led

Legg til en **LED** fra 330 Ω-motstanden til den svarte ledningen. Det lange benet vender mot motstanden. Velg knotten og sett **Knottposisjon** til 0,7. Trykk på **Kjør**. Utgangen kopierer fortsatt knotten, og LED-en lyser.

## hint:needs-op-amp

Dra en enkelt operasjonsforsterker fra skuffen **Deler**. En 741 er et godt valg.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:no-power

Operasjonsforsterkerens +forsyningspinne må dele kolonne med den røde ledningen. Dens −forsyningspinne går til den svarte ledningen.

## hint:input-not-on-knob

Operasjonsforsterkerens +inngang må dele kolonne med knottens midterste ben, sleiden.

## hint:no-feedback

Koble operasjonsforsterkerens utgang til −inngangen med en Ledning.

## hint:output-wrong

Utgangen kopierer ikke knotten. Sjekk tilbakekoblingsledningen, og at **Knottposisjon** står i midten.

## hint:led-not-on-output

Motstanden og LED-en må lage en kjede fra operasjonsforsterkerens utgang til den svarte ledningen. LED-ens lange ben vender mot motstanden.

## hint:output-sags

Utgangen er ikke omtrent 6,3 V. Sett knottens **Knottposisjon** til 0,7, og sjekk at LED-en ikke er koblet rett til knotten.

## hint:led-current

LED-en gjør ikke det den skal ennå.

## hint:led-dim

LED-en er svak. Vri knotten opp til 0,7 og trykk på **Kjør**.

## deeper:single-chips

Disse brikkene har alle én operasjonsforsterker inni og de samme bena. De er ulike inni. 741 er den gamle klassikeren. TL071 og CA3140 har veldig høy inngangsmotstand, så de belaster knapt knotten. OP07 er laget for bittesmå feil, så den holder seg nøyaktig. For én LED og en knott fungerer alle.
