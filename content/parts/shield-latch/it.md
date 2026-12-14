<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **74HC595** è uno shift register con latch: un chip a 16 pin che trasforma tre pin in otto uscite. Gli mandi un byte un bit alla volta. Ogni fronte di salita sul pin di clock (SRCLK) fa entrare il pin dati (SER), e un fronte di salita sul pin di latch (RCLK) copia tutti e otto i bit sulle uscite da QA a QH in una volta.

L'abilitazione delle uscite (OE) deve essere bassa perché le uscite funzionino. QH' passa i bit a un secondo 595, così puoi metterli in catena.

Sul motor shield tiene gli otto bit di direzione per i quattro motori, impostati dalla libreria `AFMotor` sui pin 8, 4 e 12.
