<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **TCS3200** è un sensore di colore che risponde con un'onda quadra sul suo pin OUT. Più è intensa la luce attraverso il filtro scelto, più alta è la frequenza. Una scheda la misura con `pulseIn`, e puoi guardarla con un oscilloscopio.

I pin S2 e S3 scelgono il filtro: entrambi bassi per il rosso, basso e alto per il blu, alto e basso per il chiaro (nessun filtro), entrambi alti per il verde. I pin S0 e S1 scalano la frequenza: entrambi bassi spengono l'uscita, poi 2%, 20% o 100% della velocità piena. OE basso accende l'uscita.

Sta su una scheda quadrata con il chip del sensore al centro e quattro LED bianchi intorno, che illuminano ciò che è davanti. Va bene per macchine selezionatrici di colori e robot che seguono la linea e distinguono i colori.
