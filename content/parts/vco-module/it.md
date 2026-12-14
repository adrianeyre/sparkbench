<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **modulo VCO** è un oscillatore controllato in tensione: un circuito che produce una nota la cui altezza è stabilita da una tensione. A 0 V sul suo pin CV (tensione di controllo) suona un do basso. Ogni volt in più alza la nota di un'ottava.

Ha tre pin: VCC e GND per l'alimentazione, e CV per la tensione di controllo. CV è tenuto basso dentro il modulo, quindi senza niente collegato suona la sua nota più bassa.

I VCO sono il cuore di molti sintetizzatori. Manda CV da un potenziometro, un sensore di luce o un sequencer a passi per impostare l'altezza.
