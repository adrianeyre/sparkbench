<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **MAX98357** è un piccolo amplificatore in classe D con un ingresso I2S. Una scheda gli manda il suono come numeri, campione per campione, su tre fili: il clock dei bit (**BCLK**), il clock sinistra-destra (**LRC**, chiamato anche word select) e i dati (**DIN**). Il chip ritrasforma i numeri in suono e pilota un altoparlante da 4 a 8 Ω con fino a 3 W, senza altri componenti e senza fili analogici che raccolgano il ronzio.

Sta su una piccola scheda con un connettore a sette pin (LRC, BCLK, DIN, GAIN, SD, GND e Vin) e un morsetto a vite a due vie per l'altoparlante. Funziona da 2,5 a 5,5 V. **SD** sceglie cosa riprodurre in base alla sua tensione: scollegato, la media dei canali sinistro e destro; collegato a Vin, il sinistro; attraverso una resistenza, il destro; collegato a GND, si spegne. **GAIN** regola il volume: scollegato è 9 dB, a GND 12 dB, a Vin 6 dB, e attraverso 100 kΩ a GND o a Vin 15 dB o 3 dB.

Va bene per progetti con l'ESP32 che parlano o suonano: allarmi, effetti sonori, voce e radio via internet. BCLK e LRC non vanno scambiati, e DIN va al pin su cui la scheda trasmette.
