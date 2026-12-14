<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **rund TFT-skärm** visar alla färger i en cirkel som är 1,28 tum bred. Dess minne håller fortfarande en fyrkantig bild på 240 gånger 240 pixlar, men bara cirkeln i mitten syns: allt du ritar i hörnen hamnar utanför glaset.

Den pratar via SPI på SCL (klockan) och SDA (datan). CS väljer den, DC talar om kommando eller data, och RST startar om den. BL stänger av bakgrundsbelysningen när den dras låg.

Rita runda saker med mitten på pixel (120, 120): urtavlor, mätare och klockvisare passar perfekt.

Den används för urtavlor, mätare och skärmar på smartklockor.
