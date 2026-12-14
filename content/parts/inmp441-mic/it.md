<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**INMP441** è un microfono digitale MEMS su una piccola scheda rotonda. Invece di una tensione, manda campioni di suono a 24 bit a una scheda sul bus I2S: la scheda pilota SCK (il clock dei bit) e WS (quale canale, sinistro o destro), e il microfono risponde su SD.

I suoi pin sono L/R, WS, SCK, SD, VDD e GND. Con L/R a GND (o scollegato) trasmette nel canale sinistro; con L/R a VDD, nel destro. Funziona solo a 1,8–3,3 V: i 5 V lo danneggiano. Leggilo con la libreria I2S in C o con machine.I2S in MicroPython, su una scheda con I2S come l'ESP32.

Imposta il **Livello del suono** (dB) e l'**Altezza del suono** durante un'esecuzione: una lettura dei campioni li mostra. Il simulatore non usa mai il microfono del tuo computer.
