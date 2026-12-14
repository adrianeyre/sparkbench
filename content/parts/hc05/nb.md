<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**HC-05** er en Bluetooth-seriemodul. Tekst et kort sender inn på RXD-pinnen kommer ut av TXD-pinnen på modulen den er paret med, og omvendt, på 9600 baud. For kortet er den bare en seriell port.

To HC-05 parer seg når de har samme parnavn og den ene er master mens den andre er slave. Slå på **Simulert telefon** i innstillingene til en slave, så parer den seg med en tilgjort telefon i stedet. Du kan lese og skrive teksten til den telefonen i Nettverksmonitor. STATE-pinnen er HIGH mens den er paret.

Hold EN HIGH når den får strøm, så starter den i AT-kommandomodus på 38400 baud i stedet. Da svarer den på kommandoer som `AT`, `AT+NAME?` og `AT+ROLE=1`, som endrer navn og rolle. Kortet tar 3,6 V til 6 V på VCC, men RXD er en 3,3 V-inngang. Fra et 5 V-kort mater du RXD gjennom en spenningsdeler (1 kΩ og 2 kΩ).
