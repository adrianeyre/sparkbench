<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **DAC0808** is een 8-bits digitaal-analoogomzetter (DAC). Hij leest een getal van 0 tot 255 op zijn pinnen A1 tot A8, waarbij A1 het belangrijkste bit is. Zijn IOUT-pin trekt dan zoveel 256ste delen van de referentiestroom. De referentiestroom is wat via een weerstand in VREF(+) loopt, zoals 10 kΩ vanaf 5 V voor 0,5 mA.

Het is een chip met 16 pinnen. VCC krijgt +5 V, en **VEE** heeft een negatieve voeding nodig, zoals −9 V. Daardoor kan IOUT werken op 0 V. IOUT geeft een stroom, geen spanning, dus meestal gaat hij naar de −-ingang van een opamp. Een weerstand van de uitgang van de opamp terug naar die ingang maakt van de stroom een spanning: 0,5 mA door 5 kΩ is 2,5 V.

Een board kan een getal naar zijn acht pinnen schrijven en krijgt er een vaste spanning uit. Verander het getal snel en hij maakt hellingen, driehoeken en sinusgolven.
