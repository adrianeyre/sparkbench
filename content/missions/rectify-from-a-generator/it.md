## title

Raddrizza e livella

## summary

Un generatore di funzioni oscilla in entrambe le direzioni. Un ponte raddrizzatore e un condensatore lo trasformano in una tensione costante.

## complete

Il ponte ha fatto scorrere in un solo verso l'oscillazione del generatore, e il condensatore ha riempito i vuoti tra le gobbe. Rimane solo una piccola ondulazione, quindi il LED brilla in modo stabile.

## step:add-bridge

L'alimentazione è un **generatore di funzioni**. La sua tensione oscilla tra + e − 50 volte al secondo. Aggiungi un **ponte raddrizzatore**. I suoi due piedini **~** vanno ai fili rosso e nero. Il suo piedino **+** va al resistore.

## step:add-led

Aggiungi il **LED** dal resistore al piedino **−** del ponte, piedino lungo vicino al resistore. Premi **Avvia**. Si accende, ma sfarfalla un po', 100 volte al secondo.

## step:add-capacitor

Aggiungi un **condensatore elettrolitico** tra i piedini **+** e **−** del ponte. Il suo piedino lungo, segnato **+**, va al piedino **+** del ponte. Imposta la sua **Capacità** a 470 µF. Premi **Avvia**. La tensione ora resta alta tra le gobbe.

## hint:needs-generator

L'alimentazione deve essere un generatore di funzioni. Lascialo com'è.

## hint:needs-bridge

Trascina un ponte raddrizzatore dal cassetto **Parti** sulla basetta.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:ac-not-joined

I due piedini segnati ~ prendono la tensione oscillante: uno al filo rosso, uno al filo nero.

## hint:dc-not-to-resistor

Il piedino + del ponte deve condividere una colonna con il resistore.

## hint:led-not-in-place

Il LED va dal resistore al piedino − del ponte: piedino lungo vicino al resistore.

## hint:keep-running

Lascia **Avvia** in funzione per un momento.

## hint:led-dark

Il LED resta spento. È orientato bene?

## hint:needs-capacitor

Trascina un condensatore elettrolitico dal cassetto **Parti** sulla basetta.

## hint:capacitor-not-in-place

Il condensatore va tra i piedini + e − del ponte, con il suo piedino + vicino al piedino + del ponte.

## hint:not-smooth

La tensione scende ancora molto tra le gobbe. Il condensatore è al suo posto?

## deeper:ripple

Senza il condensatore, l'uscita del ponte scende a zero 100 volte al secondo. Il condensatore immagazzina carica a ogni picco e la restituisce nei vuoti. Un condensatore più grande dà un'ondulazione più piccola. Un ponte perde circa 1,4 V, perché ogni volta conducono due diodi.
