<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **JSN-SR04T** è un sensore di distanza a ultrasuoni impermeabile. Un trasduttore sigillato su un cavo di 2,5 m manda un breve suono e ascolta la sua eco con lo stesso trasduttore; una scheda di controllo ne misura il tempo. Usa gli stessi pin dell'HC-SR04: un impulso di 10 µs su **Trig** avvia una misura, ed **Echo** resta a livello alto per tutto il viaggio di andata e ritorno del suono.

La scheda di controllo ha quattro pin: 5V, Trig, Echo e GND, e funziona da 3 V a 5,5 V. Misura da circa **25 cm a 4,5 m**. Più vicino di 25 cm il trasduttore sta ancora vibrando per il suo stesso suono, quindi non riesce a sentire l'eco: questa è la sua zona cieca.

Va bene per il livello delle cisterne d'acqua, i sensori di parcheggio delle auto e i robot all'aperto. Su un robot nell'Arena misura la vera distanza davanti a sé.
