<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**ACS712** misura la corrente con l'effetto Hall: la corrente passa in un grosso percorso di rame dentro il chip e un sensore accanto misura il campo magnetico che genera. Il percorso è isolato dal resto del chip, quindi il circuito misurato resta separato dalla scheda.

La corrente passa dal morsetto a vite, da **IP+** a **IP−**. L'uscita sta a metà dell'alimentazione senza corrente e si sposta di 185 mV per ogni ampere, in su per la corrente in un verso e in giù per l'altro. Una scheda la legge su un pin analogico.

Si usa per misurare correnti fino a 5 A nei monitor di motori e caricabatterie.
