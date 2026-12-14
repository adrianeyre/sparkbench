<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **ADC0804** is een 8-bits analoog-digitaalomzetter (ADC). Hij zet de spanning tussen VIN(+) en VIN(−) om in een getal van 0 tot 255, en zet alle acht bits tegelijk op zijn pinnen DB0 tot DB7. Dit heet een parallelle uitgang: geen bus, gewoon acht draden.

Het is een chip met 20 pinnen die op 5 V werkt. Drie stuurlijnen praten met het board. Een puls op **WR** start een meting, **INTR** wordt LAAG als hij klaar is, en als je **RD** LAAG trekt, komt het getal op de datapinnen. **CS** moet hiervoor LAAG zijn. VREF/2 bepaalt het volle bereik: laat je hem open, dan staat hij op de helft van VCC, zodat 5 V als 255 wordt gelezen. Zijn klok komt van een weerstand en een condensator op CLK R en CLK IN, en één meting duurt ongeveer 100 µs.

Hij laat zien hoe een omzetter zijn resultaat doorgeeft. Met WR aan INTR, en CS en RD aan aarde, werkt hij vanzelf, en leds op zijn datapinnen tellen op als de spanning stijgt. Zijn uitgangen gaan tot 5 V, en dat is te veel voor een board van 3,3 V.
