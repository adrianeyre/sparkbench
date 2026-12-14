<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **sensore TDS** misura i solidi disciolti totali: quanto sale, minerali e altre sostanze sono sciolti nell'acqua, in parti per milione (ppm). L'acqua del rubinetto spesso è 100–300 ppm, l'acqua piovana vicina a 0.

Una sonda a due pin va nell'acqua e il suo cavo si collega a una piccola scheda con tre pin: A (il segnale), + (3,3–5,5 V) e −. A va da 0 V fino a circa 2,3 V per 0–1000 ppm, seguendo la curva cubica della scheda: ppm = (133,42 V³ − 255,86 V² + 857,39 V) × 0,5. L'acqua calda conduce meglio, quindi la lettura sale di circa il 2 % per ogni °C sopra i 25 °C; un programma la corregge dividendo la tensione per 1 + 0,02 × (temperatura − 25).

Imposta i **Solidi disciolti (TDS)** e la **Temperatura** dell'acqua durante un'esecuzione.
