## title

Alimentazione regolata

## summary

Un regolatore 7805 trasforma un’alimentazione grezza in 5 V stabili.

## overview

Una batteria non dà una tensione stabile. Cala lentamente mentre si scarica. Anche un alimentatore da presa può oscillare. Molti circuiti hanno bisogno della stessa tensione sempre.

Un **regolatore di tensione** risolve il problema. Il 7805 prende in ingresso una tensione più alta e dà in uscita 5 V stabili, finché l’ingresso resta un po’ sopra i 5 V.

C’è un prezzo da pagare. Il regolatore si limita a trattenere la tensione in più. Trasforma quel surplus in calore. Si chiama **potenza sprecata**. Più è grande la differenza tra ingresso e uscita, più calore c’è.

Il regolatore ha bisogno anche di un **dropout**. L’ingresso deve essere un po’ più alto dell’uscita, altrimenti anche l’uscita cala.

## components

- **Alimentatore DC**: 9 V all’inizio. Puoi cambiarlo.
- **Condensatore**: 100 µF all’ingresso. Smorza i cambiamenti improvvisi.
- **Regolatore 7805**: tre piedini. L’ingresso, la massa e un’uscita stabile da 5 V.
- **Condensatore piccolo**: 100 nF all’uscita. Tiene calma l’uscita.
- **Resistore**: 330 Ω, per proteggere il LED.
- **LED**: verde. È il carico.

## circuit

Premi **Avvia**. Il LED verde si accende con 5 V stabili.

Seleziona l’alimentatore e cambia la sua **Tensione**. A 12 V il LED sembra identico. Il regolatore ce la fa.

Ora abbassala a 5 V. Il LED si affievolisce. L’ingresso è troppo basso perché il regolatore tenga 5 V. Questo è il dropout.

## maths

Ai capi del LED ci sono circa 2 V. Il resto è ai capi del resistore:

$$ I = (5 − 2) / 330 ≈ 9 mA $$

In questo momento scorrono {{ I(led-resistor) }}. Il regolatore fa cadere la tensione in più. Spreca:

$$ P = (Vin − 5) × I $$

Con {{ supply.voltage }} in ingresso, sono circa {{ (supply.voltage - 5) * I(led-resistor) : W }}. Solo {{ 5 * I(led-resistor) : W }} arrivano al carico.

## deeper:dropout

Un 7805 ha bisogno di circa 2 V in più all’ingresso rispetto a quelli che dà in uscita. Quindi un 7805 vuole almeno 7 V in ingresso. Un regolatore **low-dropout** ha bisogno solo di pochi decimi di volt in più. Ecco perché si usano con le batterie: continuano a funzionare mentre la batteria si scarica e sprecano meno.
