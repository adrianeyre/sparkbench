<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**MCP3008** è un convertitore analogico-digitale (ADC) con otto ingressi. Misura la tensione su uno qualsiasi dei suoi canali, da CH0 a CH7, come un numero da 0 a 1023, dove 1023 è la tensione sul suo pin VREF. Manda quel numero a una scheda via SPI. Due canali si possono anche leggere in coppia, per misurare la differenza tra loro.

È un chip a 16 pin con una tacca dal lato del pin 1. Gli otto canali corrono lungo un lato. Lungo l'altro lato ci sono la sua alimentazione (VDD e VREF, poi AGND e DGND) e i suoi quattro pin SPI: CLK, DOUT, DIN e CS. Una lettura comincia quando CS va a LOW e arriva un bit di start su DIN. La risposta torna su DOUT, un bit per ogni colpo di clock.

Dà otto ingressi analogici a una scheda che non ne ha, come il computer in stile Pi. Usalo per manopole, joystick e sensori di luce o di temperatura. Alimentalo a 3,3 V per una scheda a 3,3 V, così DOUT non supera mai quello che i pin della scheda possono sopportare.
