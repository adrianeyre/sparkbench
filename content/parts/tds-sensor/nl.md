<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **TDS-sensor** meet de totale hoeveelheid opgeloste stoffen: hoeveel zout, mineralen en andere dingen in water zijn opgelost, in delen per miljoen (ppm). Kraanwater is vaak 100–300 ppm, regenwater bijna 0.

Een sonde met twee pinnen gaat in het water en zijn kabel gaat in een klein printje met drie pinnen: A (het signaal), + (3,3–5,5 V) en −. A gaat van 0 V tot ongeveer 2,3 V voor 0 tot 1000 ppm, langs de derdemachtslijn van het printje: ppm = (133,42 V³ − 255,86 V² + 857,39 V) × 0,5. Warm water geleidt beter, dus de meting stijgt ongeveer 2 % voor elke °C boven 25 °C; een programma corrigeert dat door de spanning te delen door 1 + 0,02 × (temperatuur − 25).

Stel tijdens het draaien de **Opgeloste stoffen (TDS)** en de **Temperatuur** van het water in.
