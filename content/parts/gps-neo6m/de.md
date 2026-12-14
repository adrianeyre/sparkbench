<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Das **NEO-6M-GPS-Modul** berechnet seinen Standort aus den Signalen von Satelliten über ihm. Einmal pro Sekunde schickt es, was es weiß, als Textzeilen, sogenannte NMEA-Sätze, seriell mit 9600 Baud: die Uhrzeit, das Datum, den Breiten- und Längengrad und wie viele Satelliten es sieht. Jeder Satz beginnt mit `$` und endet mit einer Prüfsumme, zum Beispiel `$GPRMC,093000.00,A,5130.04200,N,…`.

Es sitzt auf einer kleinen Platine mit einer quadratischen, hellbraunen Patch-Antenne, die zum Himmel zeigen muss. Verbinde sein TX mit dem RX der Platine (und sein RX mit dem TX der Platine, wenn du ihm Einstellungen schicken willst) und verbinde die Massen. Eine Bibliothek wie TinyGPS++ in C oder micropyGPS in Python liest die Sätze für dich.

Im Simulator wählst du mit den Stimuli **Breitengrad** und **Längengrad**, wo es ist, und wie viele Satelliten es sieht. Solange **Satellitenfix** nicht an ist (und es mindestens drei sieht), sendet es die Uhrzeit, aber keinen Standort, so wie ein echtes Modul in Innenräumen.

Es eignet sich für Tracker, Karten, Tachometer und Uhren, die sich selbst per Satellit stellen.
