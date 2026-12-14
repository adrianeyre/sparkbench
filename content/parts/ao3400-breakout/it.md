<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**AO3400** è un minuscolo MOSFET a canale N. È così piccolo che sta su una schedina breakout, così puoi inserirlo come un componente più grande. I suoi pin sono gate, source e drain.

Si accende del tutto con appena 2,5 V sul gate. Per questo va bene con schede a 3,3 V come un ESP32 o un Pico. Può commutare qualche ampere.

Collega il source alla massa e il carico tra il drain e il +. Aggiungi una resistenza da 10 kΩ dal gate al source.

Tieni il gate sotto i 12 V, altrimenti il sottile gate interno si rompe.
