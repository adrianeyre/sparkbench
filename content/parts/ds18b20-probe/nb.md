<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**DS18B20** er en digital termometerbrikke, her innkapslet i et rustfritt stålrør på en vanntett kabel, så den kan ligge i vann, jord eller en fryser. Den måler fra −55 til 125 °C, med ±0,5 °C, i trinn fra 0,5 °C ned til 0,0625 °C avhengig av oppløsningen du velger.

Den snakker på **1-Wire**-bussen: én datatråd, **DQ** (gul), pluss **VDD** (rød) og **GND** (svart). Kortet starter hver melding med en tilbakestillingspuls, og hver probe har sin egen 64-bits ROM-kode, så mange prober kan dele én pinne. DQ trenger en **4,7 kΩ** pull-up-motstand til forsyningen: proben og kortet trekker bare linjen lavt.

En full 12-bits måling tar 750 ms. Leser du før du har bedt om en konvertering, får du 85 °C, verdien den starter med.
