<!-- Mission 112. Words only: the circuit and checks are in drive-forward.json. -->

## title

Rij vooruit

## summary

Zet de motordriver op een robot en kijk hoe hij naar een doelzone in de Arena rijdt.

## complete

Je robot reed vooruit tot op de doelzone. Beide wielen draaiden even snel vooruit, dus hij reed rechtdoor. Onderweg keek zijn hoofd naar links en naar rechts.

## step:add-driver

De robot heeft een **motordriver** nodig tussen het bord en zijn motoren. Een pin van het bord kan een motor niet genoeg stroom geven, maar de driver wel. Zet de motordriverchip over het midden van de breadboard. Zijn draden zitten er al.

## step:drive

Open de **Arena** en druk op **Start**. De robot rijdt twee seconden vooruit. Hij moet stoppen op de groene doelzone en onderweg naar links en rechts kijken.

## tip:drive

Kies **Arena** boven de Werkbank en druk dan op **Start**. Start je op de Werkbank, dan blijft de robot opgekrikt en kan hij niet rijden. Gebeurt dat, druk dan op **Reset** en start opnieuw in de Arena.

## hint:needs-driver

Voeg de motordriverchip toe uit de onderdelenlade.

## hint:left-motor-not-on-driver

De draad van de linkermotor moet bij pin 3 van de driver komen. Zet de chip waar de doorzichtige hint hem laat zien.

## hint:right-motor-not-on-driver

De draad van de rechtermotor moet bij pin 11 van de driver komen. Zet de chip waar de doorzichtige hint hem laat zien.

## hint:driver-not-on-board

Pin 2 van de driver moet verbonden zijn met pin 4 van het bord. Zet de chip waar de doorzichtige hint hem laat zien.

## hint:missed-goal

De robot kwam niet bij de doelzone. Kijk of je in de Arena hebt gestart en of beide wielen vooruit draaien.

## hint:head-still

Het hoofd draaide niet. Controleer de draad van pin 9 van het bord naar de servo.

## deeper:h-bridge

In de motordriver zitten twee **H-bruggen**, één voor elke motor. Een H-brug heeft vier schakelaars rond de motor. Sluit je het ene paar, dan stroomt de stroom één kant op en draait de motor vooruit. Sluit je het andere paar, dan stroomt hij de andere kant op en draait de motor achteruit. Het bord kiest alleen welk paar dicht is. De stroom komt uit de batterij.
