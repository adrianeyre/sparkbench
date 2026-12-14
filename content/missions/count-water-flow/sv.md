## title

Räkna vattenflöde

## summary

Det lilla hjulet i en vattenflödessensor gör en puls för varje varv. Ett kort räknar pulserna för att hitta flödet.

## complete

Din flödesmätare fungerar. Vatten snurrar ett hjul i YF-S201, och en sensor inuti gör en puls för varje varv. Kortet räknar pulserna med ett avbrott på ben 2. Det blir 7,5 pulser i sekunden för varje liter i minuten, så kortet dividerar för att skriva ut flödet.

## step:add-led

**Vattenflödessensorn (YF-S201)** sitter redan på Arbetsbänken, kopplad till kortet: OUT till **D2**. Lägg till en röd **lysdiod** och ett 220 Ω-motstånd för att visa rinnande vatten. Motståndet går från kortets **D13**-stift till lysdiodens långa ben. Det korta benet går vid den svarta kabeln.

## step:turn-on-the-tap

Tryck på **Kör** och öppna **Seriemonitor**. Markera sensorn och höj **Vattenflöde** till 6 L/min. Kortet skriver ut flödet och lysdioden lyser medan vatten rinner.

## tip:turn-on-the-tap

Tryck på **Kör**, markera sedan sensorn och höj **Vattenflöde**.

## hint:needs-led

Dra en **lysdiod** från lådan **Delar**.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:out-not-on-d2

Sensorns OUT-kabel måste nå kortets **D2**-stift. Den är redan kopplad: flytta den inte.

## hint:led-not-on-d13

Motståndet och lysdioden måste bilda en kedja från kortets **D13**-stift till den svarta kabeln. Lysdiodens långa ben vetter mot motståndet.

## hint:no-flow

Kortet har inte räknat 6 L/min än. Tryck på **Kör** och vänta några sekunder.

## hint:led-lit

Lysdiodernas ström är inte rätt än.

## hint:tap-closed

Lysdioden är mörk. Markera sensorn och höj **Vattenflöde** medan kretsen går.

## deeper:hall-wheel

En magnet sitter på hjulet inuti sensorn. Ett Hall-chip känner den passera en gång per varv och gör en puls. Att räkna pulser är ett jobb för ett avbrott: kortet stoppar ett ögonblick det som det håller på med för att lägga till en.
