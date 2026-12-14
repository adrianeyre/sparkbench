## title

Sveip en hobbyservo

## summary

En hobbyservo dreier til en vinkel. En liten MG90S eller en stor MG996R gjør samme jobb fra én signalledning.

## complete

Servoen svinger til 0° og så til 180°. Kortet sender en puls hvert 20. ms, og pulsbredden bestemmer vinkelen. En liten servo som MG90S og en sterk som MG996R bruker de samme tre ledningene. Den store trekker bare mer strøm.

## step:add-servo

Legg til en **hobbyservo**. En **mikroservo MG90S** er en god start; en **servo med metalldrev MG996R** eller en vanlig **servo** går også. Signalbenet går til kortets pinne 9. Strømbenet går ved den røde ledningen og jordbenet ved den svarte ledningen.

## step:run-it

Trykk på **Kjør**. Servoen svinger fra ende til ende, én gang i sekundet. Velg den for å se hvor mye strøm den tar.

## tip:run-it

Trykk på **Kjør**. Servoen svinger til 0°, venter og svinger så til 180°.

## hint:needs-servo

Dra en **hobbyservo**, for eksempel mikroservoen MG90S, fra skuffen **Deler**.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:signal-not-on-pin

Servoens signalben må dele kolonne med kortets pinne 9.

## hint:power-not-to-plus

Servoens strømben må dele kolonne med den røde ledningen.

## hint:ground-not-to-minus

Servoens jordben må dele kolonne med den svarte ledningen.

## hint:servo-current

Servoen trekker ikke riktig strøm ennå.

## hint:servo-still

Servoen får ikke strøm. Sjekk de tre bena.

## hint:program-silent

Trykk på **Kjør** og vent et øyeblikk til Programmet når den andre enden.

## deeper:pulse-width

En hobbyservo lytter etter en puls hvert 20. ms. En puls på 0,6 ms betyr 0°, 1,5 ms betyr midten og 2,4 ms betyr 180°. Inni dreier en liten motor til en sensor sier at den har nådd den vinkelen.

## deeper:big-and-small

MG90S er en liten servo med plast- eller metalldrev. MG996R er større og sterkere. En stor servo kan ta over en ampere når den skyver hardt, så gi den sin egen forsyning og ikke kortets 5 V-pinne.
