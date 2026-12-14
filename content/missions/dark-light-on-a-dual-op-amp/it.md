## title

Una luce al buio con un doppio operazionale

## summary

Qualsiasi doppio operazionale può fare da comparatore. Usane uno per accendere un LED quando un sensore di luce vede il buio.

## complete

La tua luce al buio funziona. L’operazionale non ha retroazione, quindi chiede solo quale ingresso è più alto. Quando il lato del sensore di luce sale sopra il lato della manopola, l’uscita salta in alto e il LED si accende. Un LM358, TL072, NE5532, MCP6002 o LM2904 farebbero tutti questo lavoro.

## step:add-op-amp

Questa scheda funziona a 5 V. Aggiungi un **doppio operazionale**. Un **LM358** è un buon inizio. Vanno bene anche un **TL072**, **NE5532**, **MCP6002** o **LM2904**. Conta i piedini dalla tacca: il piedino 8 va al filo rosso e il piedino 4 al filo nero. Il piedino 3 (+) va vicino al sensore di luce. Il piedino 2 (−) va vicino al piedino centrale della manopola. Premi **Avvia**.

## step:add-led

Aggiungi un **LED** dal resistore da 330 Ω al filo nero. Il suo piedino lungo guarda il resistore. Premi **Avvia**. La stanza è luminosa, quindi il LED è spento. Seleziona il sensore di luce e abbassa il **Livello di luce** a 1 lux.

## hint:needs-op-amp

Trascina un doppio operazionale dal cassetto **Parti**. Un LM358 è una buona scelta.

## hint:short-circuit

I lati + e − sono collegati direttamente. Rimuovi il filo che li collega.

## hint:no-power

Il piedino 8 deve stare nella stessa colonna del filo rosso. Il piedino 4 deve stare nella stessa colonna del filo nero.

## hint:plus-not-on-sensor

Il piedino 3 (l’ingresso + del primo operazionale) deve stare nella stessa colonna del sensore di luce.

## hint:minus-not-on-knob

Il piedino 2 (l’ingresso − del primo operazionale) deve stare nella stessa colonna del piedino centrale della manopola.

## hint:led-not-on-output

Il resistore e il LED devono formare una catena dal piedino 1, l’uscita, al filo nero. Il piedino lungo del LED guarda il resistore.

## hint:led-current

Il LED non fa ancora quello che dovrebbe.

## hint:still-bright

Il LED è spento. Fai buio: seleziona il sensore di luce e abbassa il **Livello di luce** mentre il circuito è in funzione.

## deeper:low-supply

Tutti i doppi operazionali qui hanno gli stessi otto piedini, quindi si scambiano liberamente. Controlla però l’alimentazione. L’MCP6002 è un componente da 5,5 V. Si danneggerebbe con 9 V. Ecco perché questa scheda funziona a 5 V, che tutti accettano. L’MCP6002 può anche portare la sua uscita quasi fino a ogni guida. Un LM358 o LM2904 si ferma circa 1,5 V sotto l’alimentazione.
