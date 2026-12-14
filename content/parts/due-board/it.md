<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **scheda in stile Due** è una scheda grande e veloce costruita attorno al SAM3X8E, un chip ARM a 32 bit che va a 84 MHz. Ha la stessa disposizione dei pin della scheda in stile Mega, ma funziona a **3,3 V**: un segnale a 5 V su un pin la danneggia.

Ha 12 ingressi analogici, da A0 ad A11, e due pin **DAC**, DAC0 e DAC1. Un DAC (convertitore digitale-analogico) dà una vera tensione stabile, non un impulso PWM: analogWrite su un pin DAC imposta un livello tra circa 0,55 V e 2,75 V.

La sua porta USB nativa le permette di fare da tastiera o da mouse. Alimentala dall'USB o con 7–12 V su VIN.
