<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **LCD grafico** mostra 128 per 64 pixel scuri su un pannello chiaro e retroilluminato. Il suo controller ST7920 può comunicare su otto fili dati in parallelo, oppure in seriale su tre soli fili.

Per la modalità seriale, collega **PSB** a 0 V. Allora **RS** diventa la selezione del chip (alto per ascoltare), **R/W** porta i dati ed **E** è il clock. Se PSB resta scollegato, la resistenza di pull-up della scheda tiene lo schermo in modalità parallela e lui ignora i fili seriali.

Alimentalo a 5 V su VDD e VSS, e accendi la retroilluminazione da BLA (+) e BLK (−). La libreria U8g2 disegna un'immagine in memoria, poi la manda tutta in una volta.

Si usa per menu, grafici e testo grande e facile da leggere.
