<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **sequencer a passi** suona uno schema di otto note, una alla volta. Ogni volta che il suo pin CLK (clock) va alto, passa alla nota successiva. Dopo l'ottava nota ricomincia.

Ha tre pin: VCC e GND per l'alimentazione, e CLK. La velocità dello schema dipende da quanto in fretta dai impulsi a CLK. Un timer 555 che funziona da generatore di impulsi è un buon modo per dargli il clock e suonare un ciclo regolare.

I sequencer a passi si usano nella musica elettronica per suonare cicli ripetuti, linee di basso e arpeggi, cioè le note di un accordo suonate una dopo l'altra.
