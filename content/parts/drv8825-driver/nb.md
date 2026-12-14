<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**DRV8825 stepperdriver** fungerer som A4988: pulser på STEP flytter en bipolar stegmotor, og DIR bestemmer retningen. Den tåler opptil 45 V og kan dele hvert steg i 32 mikrosteg.

Den lager sin egen logikkforsyning fra motorforsyningen, så den har ingen VDD-pinne. M0, M1 og M2 velger størrelsen på mikrostegene, og FLT-pinnen går lav hvis brikken slår seg av.

Den brukes der en stegmotor trenger mer spenning eller jevnere bevegelse.
