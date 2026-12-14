## title

Vri en knott for å dimme

## summary

En dreieenkoder dreier rundt og rundt med et klikk for hvert trinn. Et kort teller klikkene og dimmer en LED.

## complete

Du vred knotten tre klikk og kortet telte 3. En dreieenkoder sender to pulssignaler, CLK og DT. Rekkefølgen de skifter i forteller kortet hvilken vei du vred, og hvert klikk er én telling.

## step:add-encoder

Et **mikrokontroller**-kort med en gul LED ligger på brettet. Legg til en **dreieenkoder**. Koble pinnene CLK, DT og SW til kortets pinne 2, 3 og 4. Koble **+**-pinnen til kortets 5V-pinne og GND-pinnen til den svarte ledningen.

## step:turn-knob

Trykk på **Kjør** og åpne **Seriemonitor**. Vri knotten tre klikk. Kortet skriver "Brightness: 3" og LED-en lyser sterkere.

## tip:turn-knob

Trykk på **Kjør**. Åpne **Seriemonitor**. Vri knotten tre klikk.

## hint:needs-encoder

Dra en **dreieenkoder** fra skuffen **Deler** til **Benk**.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:clk-not-on-pin

Enkoderens CLK må kobles til kortets pinne 2.

## hint:dt-not-on-pin

Enkoderens DT må kobles til kortets pinne 3.

## hint:sw-not-on-pin

Enkoderens SW må kobles til kortets pinne 4.

## hint:vcc-not-on-5v

Enkoderens +-pinne må kobles til kortets 5V-pinne.

## hint:gnd-not-to-minus

Enkoderens GND-pinne må kobles til den svarte ledningen.

## hint:turn-not-seen

Kortet har ikke talt tre klikk. Trykk på **Kjør**, velg så enkoderen og vri knotten. Sjekk de fem ledningene.

## deeper:quadrature

Enkoderen har to brytere inni som åpner og lukker en kvart omdreining fra hverandre. Vri én vei, og CLK skifter før DT. Vri den andre veien, og DT skifter først. Kortet trenger bare å se hvem som kom først. Det kalles **kvadratur**. I motsetning til et potensiometer har en enkoder ingen endestopp og ingen fast posisjon: den melder bare hvor langt den har beveget seg.
