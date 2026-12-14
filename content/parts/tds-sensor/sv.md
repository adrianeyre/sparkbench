<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **TDS-sensor** mäter totalt lösta ämnen: hur mycket salt, mineraler och annat som är löst i vatten, i miljondelar (ppm). Kranvatten är ofta 100–300 ppm, regnvatten nära 0.

En givare med två stift sätts i vattnet och dess kabel kopplas till ett litet kort med tre Pinnar: A (signalen), + (3,3–5,5 V) och −. A går från 0 V upp till ungefär 2,3 V för 0 till 1000 ppm, längs kortets kubiska kurva: ppm = (133,42 V³ − 255,86 V² + 857,39 V) × 0,5. Varmt vatten leder bättre, så värdet stiger ungefär 2 % för varje °C över 25 °C; ett Program rättar det genom att dela spänningen med 1 + 0,02 × (temperatur − 25).

Ställ in **Lösta ämnen (TDS)** och vattnets **Temperatur** under en Körning.
