## title

Sving en hobbyservo

## summary

En hobbyservo drejer til en vinkel. En lille MG90S eller en stor MG996R gør det samme job fra én signalledning.

## complete

Servoen svinger til 0° og så til 180°. Boardet sender en puls hvert 20. ms, og pulsbredden bestemmer vinklen. En lille servo som MG90S og en stærk som MG996R bruger de samme tre ledninger. Den store trækker bare mere strøm.

## step:add-servo

Tilføj en **hobbyservo**. En **mikroservo MG90S** er en god start; en **servo MG996R** eller en almindelig **servo** duer også. Dens signalben går til boardets pin 9. Dens strømben går ved den røde ledning og dens jordben ved den sorte ledning.

## step:run-it

Tryk på **Kør**. Servoen svinger fra ende til anden, en gang i sekundet. Vælg den for at se, hvor meget strøm den tager.

## tip:run-it

Tryk på **Kør**. Servoen svinger til 0°, venter og svinger så til 180°.

## hint:needs-servo

Træk en **hobbyservo**, for eksempel mikroservoen MG90S, fra skuffen **Dele**.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:signal-not-on-pin

Servoens signalben skal dele kolonne med boardets pin 9.

## hint:power-not-to-plus

Servoens strømben skal dele kolonne med den røde ledning.

## hint:ground-not-to-minus

Servoens jordben skal dele kolonne med den sorte ledning.

## hint:servo-current

Servoen trækker ikke den rigtige strøm endnu.

## hint:servo-still

Servoen får ikke strøm. Tjek dens tre ben.

## hint:program-silent

Tryk på **Kør** og vent et øjeblik, til Programmet når til den anden ende.

## deeper:pulse-width

En hobbyservo lytter efter en puls hvert 20. ms. En puls på 0,6 ms betyder 0°, 1,5 ms betyder midten og 2,4 ms betyder 180°. Indeni drejer en lille motor, til en sensor siger, at den har nået den vinkel.

## deeper:big-and-small

MG90S er en lille servo med plast- eller metalgear. MG996R er større og stærkere. En stor servo kan tage over en ampere, når den skubber hårdt, så giv den sin egen forsyning og ikke boardets 5 V-Pin.
