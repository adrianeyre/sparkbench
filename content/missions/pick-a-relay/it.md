## title

Scegli un relè

## summary

Un relè è un interruttore azionato da un magnete. La sua bobina ha bisogno della tensione giusta: 3, 5, 12 o 24 V.

## complete

La bobina ha fatto scattare il relè, e i contatti hanno acceso il LED. Un relè da 3 V, 5 V, 12 V o 24 V funziona, ma ognuno ha bisogno di un’alimentazione che corrisponda alla sua bobina. La bobina e i contatti non sono collegati, quindi un piccolo circuito può comandarne un altro.

## step:add-relay

Sulla scheda c’è un LED verde con un resistore da 1 kΩ. Aggiungi un **relè**. Il suo pin **C1** va vicino al filo rosso e il suo pin **C2** vicino al filo nero. Il suo pin **COM** va vicino al filo rosso, e il suo pin **NO** al resistore. Usa il **relè da 12 V**, o un altro: **3 V**, **5 V** o **24 V**.

## step:match-coil

Seleziona l’**Alimentatore DC** e imposta la sua **Tensione** in modo che corrisponda alla bobina del relè: 12 V per il relè da 12 V. Premi **Avvia**. Il relè scatta e il LED si accende.

## tip:match-coil

Seleziona l’**Alimentatore DC** e imposta la sua **Tensione** in modo che corrisponda alla bobina del relè. Premi **Avvia**.

## hint:needs-relay

Trascina un relè dal cassetto **Parti** sulla scheda.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:coil1-not-to-plus

Il pin C1 del relè deve stare nella stessa colonna del filo rosso.

## hint:coil2-not-to-minus

Il pin C2 del relè deve stare nella stessa colonna del filo nero.

## hint:com-not-to-plus

Il pin COM del relè deve stare nella stessa colonna del filo rosso.

## hint:no-not-to-lamp

Il pin NO del relè deve stare nella stessa colonna del piedino libero del resistore.

## hint:coil-current

La corrente della bobina non è ancora giusta.

## hint:coil-weak

Quasi nessuna corrente scorre nella bobina. La bobina è collegata tra i fili rosso e nero?

## hint:lamp-current

La corrente del LED non è ancora giusta.

## hint:lamp-dark

Il LED è spento, quindi il relè non è scattato. Imposta la tensione dell’**Alimentatore DC** in modo che corrisponda alla bobina del relè.

## deeper:coil-voltages

La bobina di un relè si comporta come un resistore. La bobina di un relè da 5 V è circa 70 Ω, quindi assorbe circa 70 mA a 5 V. Una bobina da 12 V è circa 400 Ω e assorbe 30 mA. Una bobina da 24 V è circa 1600 Ω e assorbe 15 mA. Un relè ha bisogno di circa tre quarti della tensione della sua bobina per attirare, e rilascia a circa un decimo.
