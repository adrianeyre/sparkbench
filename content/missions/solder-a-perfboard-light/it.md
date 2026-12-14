## title

Salda una luce su una basetta forata

## summary

Una basetta forata non ha collegamenti nascosti. Salda su di essa un resistore e un LED, unisci le loro piazzole e accendi il LED.

## complete

Il tuo LED brilla. Su una basetta forata nulla è collegato finché non lo colleghi tu. Le saldature fissano ogni piedino alla sua piazzola. I ponti di saldatura uniscono una piazzola alla successiva. La corrente è andata dalla batteria, attraverso il resistore e il LED, ed è tornata.

## step:solder-resistor

Una **basetta forata** è una basetta di piazzole di rame. A differenza di una breadboard, nessuna piazzola è collegata al suo interno. Il filo rosso della batteria finisce sulla piazzola **b1**. Il resistore sta sulle piazzole **a1** e **a5**.

Seleziona il resistore e premi **Salda** per fissare entrambi i piedini. Poi scegli lo strumento **Ponte di saldatura** e clicca sulla piazzola **b1**, poi sulla piazzola **a1**. Questo unisce il filo rosso al resistore. Premi di nuovo **Ponte di saldatura** per smettere.

## tip:solder-resistor

Seleziona il resistore, premi **Salda**, poi usa lo strumento **Ponte di saldatura** per unire la piazzola b1 alla piazzola a1.

## step:join-led

Il LED sta sulle piazzole **a6** e **a7**. Il suo piedino lungo (l'anodo) è su **a6**. Seleziona il LED e premi **Salda**. Poi usa lo strumento **Ponte di saldatura** per unire la piazzola **a5** alla piazzola **a6**. Ora il resistore alimenta il LED.

## tip:join-led

Seleziona il LED, premi **Salda**, poi usa lo strumento **Ponte di saldatura** per unire la piazzola a5 alla piazzola a6.

## step:close-loop

Resta un filo: il filo nero della batteria finisce sulla piazzola **b7**. Usa lo strumento **Ponte di saldatura** per unire la piazzola **a7** alla piazzola **b7**. Questo chiude l'anello.

## tip:close-loop

Usa lo strumento **Ponte di saldatura** per unire la piazzola a7 alla piazzola b7.

## step:run-it

Premi **Avvia**. Il LED dovrebbe brillare. Un LED sta bene con una corrente tra 5 e 20 mA.

## tip:run-it

Premi **Avvia**. Se non brilla, controlla che ogni piedino sia saldato.

## hint:resistor-not-joined

Il filo rosso deve raggiungere il resistore. Salda entrambi i piedini del resistore, poi fai un ponte dalla piazzola b1 alla piazzola a1.

## hint:led-not-joined

Il resistore e il LED devono essere uniti. Salda i piedini del LED, poi fai un ponte dalla piazzola a5 alla piazzola a6.

## hint:loop-not-closed

L'anello non è ancora chiuso. Fai un ponte dalla piazzola a7 alla piazzola b7 e controlla che il piedino corto del LED sia saldato.

## hint:led-current

La corrente nel LED non è ancora nell'intervallo sicuro.

## hint:led-dark

Scorre quasi nessuna corrente. Premi **Avvia** e controlla che ogni piedino sia saldato.

## hint:too-bright

Scorre troppa corrente. Seleziona il resistore e scegli un valore più grande, come 470 Ω.

## deeper:why-solder

Su una breadboard, clip a molla tengono ogni piedino e uniscono i fori in una striscia. È veloce, ma non dura. Su una basetta forata, lo stagno fuso è colla e filo insieme. Una saldatura tiene un piedino alla sua piazzola per sempre, e un ponte porta corrente da una piazzola alla successiva.

Lo stagno è una miscela di metalli che fonde a bassa temperatura. Scorre sul rame e si indurisce. Una buona saldatura è lucida. Una opaca e grumosa potrebbe non condurre corrente, e si chiama saldatura fredda.
