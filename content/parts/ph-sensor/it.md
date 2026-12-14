<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **sonda pH con scheda** misura quanto l'acqua è acida o basica. La sonda è un elettrodo di vetro su un cavo che va a una presa BNC; la scheda trasforma la sua minuscola tensione in una che una scheda può leggere su PO: circa 2,5 V a pH 7 (neutro), 0,18 V in più per ogni unità di pH più acida e 0,18 V in meno per ogni unità più basica, con un'alimentazione a 5 V.

I suoi sei Pin del connettore sono TO, DO, PO, G, G e V+. Collega V+ a 5 V, una G a massa e PO a un Pin analogico; calcola il pH come 7 + (2,5 − volt) ÷ 0,18. TO dà una tensione da un termistore che sale quando l'acqua si scalda, e DO va alto quando il pH raggiunge il limite che imposti con il trimmer della scheda (l'impostazione **Limite di pH**).

Imposta il **pH** (0–14) e la **Temperatura** dell'acqua mentre un'esecuzione è in corso. Le sonde vere vanno tarate in soluzioni tampone; qui la curva è esatta.
