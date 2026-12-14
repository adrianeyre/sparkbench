<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **TFT-skärm** visar alla färger. Den här är 1,3 tum bred, fyrkantig, med 240 gånger 240 pixlar på en IPS-panel, så den ser skarp ut från alla vinklar.

Den pratar via SPI på SCL (klockan) och SDA (datan). DC talar om kommando eller data, och RES startar om den. Den här modulen har **inget CS-stift**, så den lyssnar alltid: den kan inte dela sina SPI-trådar med en annan enhet. BLK stänger av bakgrundsbelysningen när den dras låg; lämnas den öppen förblir den på.

Varje pixel är en 16-bitars RGB565-färg. IPS-paneler behöver kommandot "invert" för att visa sanna färger, vilket biblioteket skickar åt dig.

Den används för ljusa mätare, urtavlor och bilder.
