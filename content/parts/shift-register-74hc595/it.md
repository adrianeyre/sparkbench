<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **74HC595** è un registro a scorrimento che trasforma tre pin della scheda in otto uscite. La scheda invia un byte un bit alla volta: porta SER alto o basso, poi dà un impulso a SRCLK, e ogni impulso sposta ogni bit di un posto. Una volta dentro tutti e otto, un impulso su RCLK li copia sulle uscite da QA a QH nello stesso istante, così i LED non sfarfallano mentre entra il byte successivo.

È un chip a 16 pin. VCC e GND lo alimentano da 2 a 6 V. OĒ deve essere basso perché le uscite funzionino, e SRCLR̄ deve essere alto, altrimenti il registro resta vuoto. QH' è il bit che cade dalla fine: collegalo a SER di un secondo 74HC595, dai il clock a entrambi insieme, e tre pin pilotano sedici uscite, o di più con più chip.

Ogni uscita può pilotare un LED attraverso un resistore. Va bene per file di LED, cifre a 7 segmenti, barre LED e schede di relè. In C, `shiftOut` invia un byte; in MicroPython lo fa il driver `sr_74hc595_bitbang`.
