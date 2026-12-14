<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**DS18B20** er en digital termometerchip, her forseglet i et rør af rustfrit stål på et vandtæt kabel, så den kan ligge i vand, jord eller en fryser. Den måler fra −55 til 125 °C, med ±0,5 °C, i trin fra 0,5 °C ned til 0,0625 °C afhængigt af den opløsning, du vælger.

Den taler på **1-Wire**-bussen: én datatråd, **DQ** (gul), plus **VDD** (rød) og **GND** (sort). Kortet starter hver besked med en nulstillingsimpuls, og hver probe har sin egen 64-bit ROM-kode, så mange prober kan dele én pin. DQ skal have en **4,7 kΩ** pull-up-modstand til forsyningen: Proben og kortet trækker kun linjen lav.

En fuld 12-bit måling tager 750 ms. Hvis du læser, før du har bedt om en konvertering, får du 85 °C, den værdi, den starter med.
