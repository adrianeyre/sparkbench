<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Papan ala Due** adalah papan besar dan cepat yang dibuat di sekitar SAM3X8E, chip ARM 32 bit yang berjalan pada 84 MHz. Susunan pinnya sama dengan papan ala Mega, tetapi ia bekerja dengan **3,3 V**: sinyal 5 V pada sebuah pin merusaknya.

Ia punya 12 masukan analog, A0 sampai A11, dan dua pin **DAC**, DAC0 dan DAC1. DAC (pengubah digital ke analog) memberi tegangan yang benar-benar stabil, bukan pulsa PWM: analogWrite pada pin DAC mengatur level antara sekitar 0,55 V dan 2,75 V.

Port USB bawaannya membuatnya bisa bertindak sebagai keyboard atau mouse. Beri daya dari USB atau dengan 7–12 V di VIN.
