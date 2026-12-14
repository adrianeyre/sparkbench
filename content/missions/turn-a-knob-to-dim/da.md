## title

Drej en knap for at dæmpe

## summary

En drejeenkoder drejer rundt og rundt med et klik ved hvert trin. Et board tæller klikkene og dæmper en LED.

## complete

Du drejede knappen tre klik, og boardet talte 3. En drejeenkoder sender to pulssignaler, CLK og DT. Rækkefølgen, de skifter i, fortæller boardet, hvilken vej du drejede, og hvert klik er én optælling.

## step:add-encoder

Et **mikrokontroller**-board med en gul LED sidder på brættet. Tilføj en **drejeenkoder**. Forbind dens CLK-, DT- og SW-Pins med boardets pin 2, 3 og 4. Forbind dens **+**-Pin med boardets 5V-Pin og dens GND-Pin med den sorte ledning.

## step:turn-knob

Tryk på **Kør** og åbn **Serial-monitor**. Drej knappen tre klik. Boardet skriver "Brightness: 3", og LED'en lyser kraftigere.

## tip:turn-knob

Tryk på **Kør**. Åbn **Serial-monitor**. Drej knappen tre klik.

## hint:needs-encoder

Træk en **drejeenkoder** fra skuffen **Dele** ud på **Værkbænk**.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:clk-not-on-pin

Enkoderens CLK skal forbindes med boardets pin 2.

## hint:dt-not-on-pin

Enkoderens DT skal forbindes med boardets pin 3.

## hint:sw-not-on-pin

Enkoderens SW skal forbindes med boardets pin 4.

## hint:vcc-not-on-5v

Enkoderens +-Pin skal forbindes med boardets 5V-Pin.

## hint:gnd-not-to-minus

Enkoderens GND-Pin skal forbindes med den sorte ledning.

## hint:turn-not-seen

Boardet har ikke talt tre klik. Tryk på **Kør**, vælg så enkoderen og drej knappen. Tjek de fem ledninger.

## deeper:quadrature

Enkoderen har to kontakter indeni, der åbner og lukker en kvart omdrejning fra hinanden. Drej den ene vej, og CLK skifter før DT. Drej den anden vej, og DT skifter først. Boardet behøver kun at se, hvem der kom først. Det kaldes **kvadratur**. I modsætning til et potentiometer har en enkoder intet endestop og ingen fast position: den melder kun, hvor langt den har bevæget sig.
