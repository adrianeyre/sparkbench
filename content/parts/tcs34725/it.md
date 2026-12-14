<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **TCS34725** è un sensore di colore. Dietro la sua minuscola finestra ci sono fotodiodi con filtri rosso, verde e blu e uno senza filtro (chiaro). Conta la luce che riceve ciascuno e manda i quattro conteggi a una scheda via I2C, all'indirizzo 0x29.

Sta su una piccola scheda con un LED bianco accanto al sensore. Il LED illumina ciò che tieni davanti, quindi i colori si leggono uguali in una scatola buia; tira il pin del LED verso il basso per spegnerlo. Puoi impostare il guadagno (1×, 4×, 16× o 60×) e per quanto tempo raccoglie la luce (da 2,4 ms a 614 ms). Il suo pin INT può andare basso quando la luce esce da un intervallo che hai impostato.

Va bene per selezionatori di colori, giochi di abbinamento colori e lampade che copiano il colore di un cartoncino.
