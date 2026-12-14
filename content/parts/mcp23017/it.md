<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**MCP23017** aggiunge sedici pin via I2C, in due porte da otto: **GPA0**–**GPA7** e **GPB0**–**GPB7**. Ogni pin può essere un ingresso o un'uscita, e ogni ingresso può attivare un debole pull-up, quindi un pulsante verso massa non richiede altro.

Le uscite pilotano in entrambi i versi e possono accendere un LED da entrambi i lati. **INTA** e **INTB** dicono alla scheda quando un ingresso cambia, e ricordano quale pin è cambiato e com'era la porta in quel momento.

**A0**, **A1** e **A2** impostano il suo indirizzo da 0x20 a 0x27. **RESET** deve essere tenuto HIGH, altrimenti il chip resta in reset e non risponde a nulla. Funziona da 1,8 V a 5,5 V.

Si usa per grandi pannelli di pulsanti, file di LED e tutto ciò che richiede più pin di quanti ne abbia una scheda.
