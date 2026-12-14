<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**PMS5003** räknar partiklarna i luften. En liten fläkt drar luft genom dess metallåda förbi en laser, och en ljussensor räknar blixtarna när korn av damm, rök och pollen svävar förbi. Utifrån räkningarna räknar den ut PM1.0, PM2.5 och PM10: massan av partiklar mindre än 1, 2,5 och 10 tusendels millimeter i varje kubikmeter (µg/m³).

Den skickar ett meddelande på 32 byte via seriell länk i 9600 baud en gång i sekunden (aktivt läge), eller när den blir tillfrågad (passivt läge). Dess fläkt behöver 5 V, men dess seriella stift använder 3,3 V. SET låg får den att sova; RESET låg startar om den. Efter start eller uppvaknande tar det ungefär 30 sekunder för fläkten att stabilisera sig innan värdena blir rätt.

Den passar för luftkvalitetsmätare som varnar för rök, pollen eller avgaser från trafiken.
