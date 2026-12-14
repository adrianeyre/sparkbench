<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Questo **anello di LED RGB** ha 12 LED a colori in cerchio. Ogni LED ha un minuscolo chip dentro (stile WS2812B), quindi puoi impostare ogni LED sul suo colore.

La scheda manda tutti i colori su un solo filo dati verso DIN. Ogni LED tiene il suo colore e passa il resto tramite DOUT, quindi anelli e strisce possono essere collegati a catena.

Ogni LED assorbe fino a 60 mA al bianco pieno. Una piccola resistenza (da 300 a 500 Ω) sul filo dati e un grande condensatore sull'alimentazione aiutano a farlo funzionare in modo affidabile. Funziona a 5 V.
