<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **PC-vifte med 4 pinner** er en datamaskinvifte på 12 V som du kan styre.

Den blå ledningen er PWM. Send den et PWM-signal for å stille inn farten. Uten signal går den for fullt.

Den grønne ledningen er turtellerutgangen. Den gir to pulser for hver omdreining. Den er open drain, så gi den en pull-up. Tell pulsene for å regne ut farten.

Koble GND på viften til GND på kortet.
