<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Trawsnewidydd analog-i-ddigidol (ADC) 8-did yw'r **ADC0804**. Mae'n troi'r foltedd rhwng VIN(+) a VIN(−) yn rhif o 0 i 255, ac yn rhoi'r wyth did i gyd ar ei binnau DB0 i DB7 ar yr un pryd. Allbwn paralel yw hwn: dim bws, dim ond wyth gwifren.

Sglodyn 20 pin ydyw sy'n rhedeg ar 5 V. Mae tair llinell reoli yn siarad â'r bwrdd. Mae pwls ar **WR** yn dechrau darlleniad, mae **INTR** yn mynd yn ISEL pan fydd wedi gorffen, ac mae tynnu **RD** yn ISEL yn rhoi'r rhif ar y pinnau data. Rhaid i **CS** fod yn ISEL ar gyfer hyn i gyd. Mae VREF/2 yn gosod yr ystod lawn: wedi'i adael yn agored mae'n eistedd ar hanner VCC, felly mae 5 V yn darllen fel 255. Daw ei gloc o wrthydd a chynhwysydd ar CLK R a CLK IN, ac mae un darlleniad yn cymryd tua 100 µs.

Mae'n dangos sut mae trawsnewidydd yn trosglwyddo ei ganlyniad. Gyda WR wedi'i glymu i INTR, a CS ac RD i'r ddaear, mae'n rhedeg ar ei ben ei hun, ac mae LEDau ar ei binnau data yn cyfrif i fyny wrth i'r foltedd godi. Mae ei allbynnau'n codi i 5 V, sy'n ormod i fwrdd 3.3 V.
