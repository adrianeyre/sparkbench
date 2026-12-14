<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **MAX232** är ett chip som låter ett kort prata med en gammal RS-232-serieport. Ett korts serieledning är 0 V och 5 V. En RS-232-ledning svänger från ungefär −8 V till +8 V, och den är upp och ner: vila är −8 V.

Chipet gör de höga spänningarna från 5 V. Det använder fyra kondensatorer på 1 µF som laddningspump. Sätt dem på C1+ och C1−, C2+ och C2−, V+ och V−.

T1IN tar emot kortets TX, och T1OUT skickar ut det som RS-232. R1IN tar emot en RS-232-ledning, och R1OUT ger den till kortets RX.

Två MAX232-chip rygg mot rygg låter två kort prata över en lång kabel.
