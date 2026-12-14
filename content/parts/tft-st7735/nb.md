<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **TFT-skjerm** viser full farge. Denne er 1,8 tommer, med 128 ganger 160 piksler.

Den snakker over SPI. CS velger den, A0 (også kalt DC) sier kommando eller data, og RESET starter den på nytt. LED-pinnen tenner baklyset; uten den forblir skjermen mørk.

Hver piksel er en 16-bits farge kalt RGB565: 5 bit rød, 6 grønn og 5 blå. Noen paneler bytter rød og blå, og det er derfor biblioteket spør hvilken fane-farge skjermen din har.

Den brukes til fargeikoner, målere og små bilder.
