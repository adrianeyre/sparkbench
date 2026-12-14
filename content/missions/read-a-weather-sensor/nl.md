## title

Een weersensor uitlezen

## summary

Een DHT11 of DHT22 meet temperatuur en luchtvochtigheid en stuurt ze via één draad naar een bord.

## complete

Je weersensor werkt. De DHT stuurt het bord een korte salvo pulsen over zijn DATA-draad, met de temperatuur en de luchtvochtigheid erin. Het bord print ze elke twee seconden. Als de temperatuur boven 28 °C komt, laat het programma de led branden. Een DHT22 is nauwkeuriger dan een DHT11.

## step:add-sensor

Voeg een **DHT22**-sensor toe. Een **DHT11** doet hetzelfde werk. Zijn VCC gaat naar de **5V**-pin van het bord en zijn GND bij de zwarte draad. Zijn DATA gaat naar de **D2**-pin van het bord.

## step:warm-the-air

Druk op **Start** en open de **Seriële monitor**. Het bord print de temperatuur en de luchtvochtigheid. Selecteer de sensor en verhoog de **Temperatuur** naar 30 °C. De led gaat branden.

## tip:warm-the-air

Druk op **Start**, selecteer dan de sensor en verhoog de **Temperatuur**.

## hint:needs-sensor

Sleep een **DHT22** of **DHT11** uit de lade **Onderdelen**.

## hint:short-circuit

De plus- en de minkant zijn direct verbonden. Haal de draad weg die ze verbindt.

## hint:vcc-not-to-5v

De VCC van de sensor moet in dezelfde kolom zitten als de **5V**-pin van het bord.

## hint:gnd-not-to-minus

De GND van de sensor moet in dezelfde kolom zitten als de zwarte draad.

## hint:data-not-on-d2

De DATA van de sensor moet in dezelfde kolom zitten als de **D2**-pin van het bord.

## hint:no-reading

Het bord heeft geen meting geprint. Druk op **Start**, wacht een paar seconden en controleer de drie draden.

## hint:led-lit

De stroom van de led klopt nog niet.

## hint:air-still-cool

De led is donker. Selecteer de sensor en verhoog de **Temperatuur** boven 28 °C terwijl de schakeling loopt.

## deeper:dht11-or-dht22

De DHT11 geeft hele graden, van 0 tot 50 °C, en luchtvochtigheid van 20 tot 90 %. De DHT22 geeft tienden van een graad, van −40 tot 80 °C, en luchtvochtigheid van 0 tot 100 %. Beide hebben twee seconden tussen metingen nodig. Hun programma’s gebruiken dezelfde bibliotheek, maar jij vertelt haar welke je hebt.
