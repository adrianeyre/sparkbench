<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **TFT-skärm** visar full färg. Den här är 1,8 tum, med 128 gånger 160 pixlar.

Den pratar via SPI. CS väljer den, A0 (också kallad DC) säger kommando eller data, och RESET startar om den. LED-pinnen tänder bakgrundsbelysningen; utan den förblir skärmen mörk.

Varje pixel är en 16-bitarsfärg som kallas RGB565: 5 bitar rött, 6 grönt och 5 blått. Vissa paneler byter plats på rött och blått, och därför frågar biblioteket vilken flikfärg din skärm har.

Den används för färgikoner, mätare och små bilder.
