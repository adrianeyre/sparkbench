## title

Proteggere una lavatrice con un differenziale

## summary

Collega un interruttore differenziale davanti a una lavatrice, in modo che una dispersione verso terra la spenga.

## complete

Tutta la corrente della lavatrice esce dalla fase del differenziale e torna dal suo neutro. Se una parte si disperdesse verso terra, il differenziale lo noterebbe e scatterebbe. Non lavorare mai sulla vera tensione di rete: questa è una simulazione.

## step:wire-the-rcd-in

Aggiungi un **Interruttore differenziale**. Collega la L dell’alimentazione alla sua **Lin** e la N dell’alimentazione alla sua **Nin**.

## step:wire-the-washer

Collega la **Lout** del differenziale alla L della lavatrice, e la sua **Nout** alla N della lavatrice. La E della lavatrice è già a terra.

## step:run-the-washer

Premi **Avvia**. La lavatrice assorbe circa 8,7 A attraverso il differenziale, e non c’è nessuna dispersione.

## tip:wire-the-rcd-in

Sia la fase sia il neutro passano attraverso un differenziale.

## tip:wire-the-washer

I morsetti di uscita sono dal lato del differenziale rivolto alla lavatrice.

## tip:run-the-washer

Premi Avvia e lascialo in funzione.

## hint:rcd-live-in

Collega la L dell’alimentazione alla Lin del differenziale.

## hint:rcd-neutral-in

Collega la N dell’alimentazione alla Nin del differenziale.

## hint:washer-live

Collega la Lout del differenziale alla L della lavatrice.

## hint:washer-neutral

Collega la Nout del differenziale alla N della lavatrice.

## hint:washer-off

Non passa corrente attraverso il differenziale. Il circuito è in funzione?

## deeper:thirty-milliamps

Un differenziale confronta la corrente che esce sulla fase con quella che torna sul neutro. Dovrebbero essere uguali. Se mancano 30 mA o più, la corrente sta passando dove non dovrebbe, magari attraverso una persona. Il differenziale toglie l’alimentazione in una frazione di secondo.
