<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **MAX232** è un chip che permette a una scheda di parlare con una vecchia porta seriale RS-232. La linea seriale di una scheda è a 0 V e 5 V. Una linea RS-232 oscilla da circa −8 V a +8 V, ed è capovolta: a riposo è a −8 V.

Il chip crea quelle tensioni alte partendo da 5 V. Usa quattro condensatori da 1 µF come pompa di carica. Mettili su C1+ e C1−, C2+ e C2−, V+ e V−.

T1IN prende il TX della scheda, e T1OUT lo manda fuori come RS-232. R1IN prende una linea RS-232, e R1OUT la dà all'RX della scheda.

Due chip MAX232 uno di fronte all'altro permettono a due schede di parlare attraverso un cavo lungo.
