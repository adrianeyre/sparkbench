<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **TFT-skærm** viser fuld farve. Denne er 1,8 tommer, med 128 gange 160 pixel.

Den taler over SPI. CS vælger den, A0 (også kaldet DC) siger kommando eller data, og RESET genstarter den. LED-benet tænder baggrundslyset; uden det forbliver skærmen mørk.

Hver pixel er en 16-bit farve kaldet RGB565: 5 bit rød, 6 grøn og 5 blå. Nogle paneler bytter rød og blå, og derfor spørger biblioteket, hvilken fanefarve din skærm har.

Den bruges til farveikoner, måleinstrumenter og små billeder.
