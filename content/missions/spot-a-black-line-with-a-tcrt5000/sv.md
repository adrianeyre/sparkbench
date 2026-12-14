## title

Upptäck en svart linje med en TCRT5000

## summary

En TCRT5000 lyser med infrarött mot marken och håller koll på vad som studsar tillbaka. En svart linje skickar tillbaka mindre.

## complete

Din linjedetektor fungerar. TCRT5000 har en infraröd LED och en fototransistor sida vid sida. Vit mark studsar tillbaka mycket ljus, så fototransistorn leder och LED:en förblir av. En svart linje studsar tillbaka lite, fototransistorn slutar leda, och NPN-transistorn tänder LED:en.

## step:add-sensor

Lägg till en **TCRT5000 reflexsensor**. Dess A-ben går till 220 Ω-motståndet och dess K-ben vid den svarta kabeln. Dess C-ben går till 10 kΩ-pull-up-motståndet och dess E-ben vid den svarta kabeln. Tryck på **Kör**. Marken är vit, så LED:en förblir mörk.

## step:cross-the-line

Markera sensorn och skjut **Yta under** ner till 5, nästan svart. Lite ljus studsar tillbaka, och LED:en tänds.

## tip:cross-the-line

Markera sensorn och skjut sedan **Yta under** nedåt medan Kretsen går.

## hint:needs-sensor

Dra en **TCRT5000 reflexsensor** från lådan **Delar**.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:k-not-to-minus

Sensorns K-ben måste dela kolumn med den svarta kabeln.

## hint:e-not-to-minus

Sensorns E-ben måste dela kolumn med den svarta kabeln.

## hint:sensor-not-in-loop

Sensorns ben måste möta motstånden: A går till 220 Ω-motståndet och C till 10 kΩ-motståndet.

## hint:led-dark

LED:en lyser, men marken är vit. Kontrollera sensorns ben.

## hint:led-lit-early

LED:en lyser, men marken är vit. Kontrollera sensorns ben.

## hint:led-lit

LED-strömmen är inte rätt än.

## hint:surface-still-white

LED:en är fortfarande mörk. Markera sensorn och skjut **Yta under** nedåt mot svart.

## deeper:distance-matters

Sensorn fungerar bäst ungefär 2 eller 3 mm från ytan. Lyfter du den högre kommer mindre ljus tillbaka, även från vitt papper. Det är därför linjeföljande robotar monterar sensorerna lågt, strax ovanför marken.
