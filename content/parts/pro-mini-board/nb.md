<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **Pro Mini-lignende kort** er et bitte lite kort bygget rundt ATmega328P, samme brikke som det Uno-lignende kortet, men uten USB-kontakt og uten USB-til-seriell-brikke. Det gjør det lite og billig for byggeprosjekter der kortet blir værende inni.

For å laste opp et program eller bruke seriellmonitoren kobler du en **USB-seriell-adapter** til programmeringslisten med seks pinner: TXD på adapteren til RXI på kortet, RXD på adapteren til TXO på kortet, og GND til GND. Uten adapter går Serial-teksten fra kortet ingen steder.

Gi det jevne 5 V eller 3,3 V på VCC, eller 6–12 V på RAW gjennom den egne regulatoren. Innstillingen velger 5 V eller 3,3 V. Over 5,5 V på VCC, over 12 V på RAW eller strøm koblet feil vei ødelegger det.
