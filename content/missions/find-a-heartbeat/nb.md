## title

Finn et hjerteslag

## summary

En MAX30102 sender lys inn i en fingertupp og ser det dempes for hvert hjerteslag. Et kort teller slagene.

## complete

Pulsmåleren din virker. Blod tar opp mer lys hver gang hjertet presser det gjennom fingeren din. MAX30102 sender lysmålingene til kortet over I2C. Kortet finner dalene, måler tiden mellom dem og skriver ut slag per minutt.

## step:add-sensor

Legg til en **MAX30102 pulssensor**. VIN går til **5V**-pinnen på kortet og GND ved den svarte ledningen. SDA går til **A4** og SCL til **A5**.

## step:put-a-finger-on

Trykk på **Kjør** og åpne **Seriemonitor**. Velg sensoren og slå på **Finger på sensoren**. Etter noen slag skriver kortet ut slag per minutt.

## tip:put-a-finger-on

Trykk på **Kjør**, velg deretter sensoren og slå på **Finger på sensoren**.

## hint:needs-sensor

Dra en **MAX30102 pulssensor** fra skuffen **Deler**.

## hint:short-circuit

Pluss- og minussiden er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:vin-not-to-5v

VIN på sensoren må dele kolonne med **5V**-pinnen på kortet.

## hint:gnd-not-to-minus

GND på sensoren må dele kolonne med den svarte ledningen.

## hint:sda-not-on-a4

SDA på sensoren må dele kolonne med **A4**-pinnen på kortet.

## hint:scl-not-on-a5

SCL på sensoren må dele kolonne med **A5**-pinnen på kortet.

## hint:no-beats

Kortet har ikke funnet et slag ennå. Trykk på **Kjør**, slå på **Finger på sensoren** og vent noen sekunder.

## deeper:red-and-infrared

MAX30102 har en rød LED og en infrarød LED. Blod som bærer oksygen tar dem opp ulikt. Sammenligner du de to målingene, kan du se hvor mye oksygen blodet bærer. Dette oppdraget teller bare slag fra det infrarøde lyset.
