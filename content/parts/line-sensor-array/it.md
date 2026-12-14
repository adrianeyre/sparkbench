<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **barra di 5 sensori di linea** è una scheda con cinque sensori riflettenti in fila lungo il bordo anteriore, tutti rivolti verso il basso. Ognuno manda luce a infrarossi sul pavimento e misura quanta ne torna indietro, così un robot può capire dove si trova una linea scura sotto di sé: a sinistra, al centro o a destra.

Ogni canale ha due uscite. La sua uscita analogica (da A1 ad A5) è una tensione che sale sopra una superficie scura e scende sopra una chiara. La sua uscita digitale (da D1 a D5) viene da un comparatore: va alta sopra una linea scura e bassa sopra un pavimento chiaro, e il piccolo LED del canale si accende finché vede una superficie chiara. Il trimmer blu imposta la sensibilità: giralo in su e più superfici contano come scure. Alimentala a 3,3 V o 5 V; le uscite arrivano fino all'alimentazione.

Si usa sui robot seguilinea: leggi le cinque uscite digitali per sterzare verso la linea, o le uscite analogiche per trovarne il centro con più precisione.
