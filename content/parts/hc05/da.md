<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**HC-05** er et Bluetooth-modul til seriel kommunikation. Tekst, et kort sender ind i dens RXD-pin, kommer ud af TXD-pinnen på det modul, den er parret med, og omvendt, ved 9600 baud. For kortet er det bare en seriel port.

To HC-05 parres, når de har samme parringsnavn, og den ene er master, mens den anden er slave. Slå **Simuleret telefon** til i en slaves indstillinger, så parres den i stedet med en foregivet telefon. Du kan læse og skrive den telefons tekst i netværksmonitoren. STATE-pinnen er HØJ, mens den er parret.

Hold EN HØJ, når den tændes, så starter den i stedet i AT-kommandotilstand ved 38400 baud. Så svarer den på kommandoer som `AT`, `AT+NAME?` og `AT+ROLE=1`, der ændrer dens navn og rolle. Kortet tager 3,6 V til 6 V på VCC, men RXD er en 3,3 V-indgang. Fra et 5 V-kort skal du føre RXD gennem en spændingsdeler (1 kΩ og 2 kΩ).
