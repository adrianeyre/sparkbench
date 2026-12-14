<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**DS18B20** är ett digitalt termometerchip, här inkapslat i ett rostfritt stålrör på en vattentät kabel så att det kan ligga i vatten, jord eller en frys. Den mäter från −55 till 125 °C, med ±0,5 °C, i steg från 0,5 °C ner till 0,0625 °C beroende på vilken upplösning du väljer.

Den pratar på **1-Wire**-bussen: en datatråd, **DQ** (gul), plus **VDD** (röd) och **GND** (svart). Kortet inleder varje meddelande med en återställningspuls, och varje sond har sin egen 64-bitars ROM-kod, så många sonder kan dela ett stift. DQ behöver ett **4,7 kΩ** pull-up-motstånd till matningen: sonden och kortet drar bara linjen låg.

En full 12-bitars avläsning tar 750 ms. Om du läser innan du bett om en omvandling får du 85 °C, värdet den startar med.
