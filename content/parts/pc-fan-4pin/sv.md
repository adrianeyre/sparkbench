<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **datorfläkt med 4 stift** är en 12 V-datorfläkt som du kan styra.

Den blå sladden är PWM. Skicka en PWM-signal till den för att ställa in farten. Utan signal går den för fullt.

Den gröna sladden är varvräknaren (tach). Den pulsar två gånger varje varv. Den har öppen drain, så ge den ett pull-up-motstånd. Räkna pulserna för att räkna ut farten.

Koppla fläktens GND till kortets GND.
