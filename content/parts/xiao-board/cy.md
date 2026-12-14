<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Bwrdd 3.3 V maint bawd wedi'i adeiladu o amgylch y SAMD21, sglodyn ARM, yw **bwrdd arddull XIAO**. Mae ganddo 11 pin, D0 i D10, ar hyd dwy ymyl, â hanner tyllau fel y gellir ei sodro'n fflat ar fwrdd arall hefyd.

Mae pin A0 (D0) yn **DAC**: mae analogWrite arno yn rhoi foltedd gwir o 0 i 3.3 V. Gall pob pin arall ddarllen folteddau analog, a gall y rhan fwyaf wneud PWM.

Mae'n rhedeg C neu MicroPython, sy'n enwi ei binnau A0_D0 i A10_D10. Mae ei LED defnyddiwr melyn yn goleuo pan fydd ei bin yn LOW. Dim ond 3.3 V y mae ei binnau'n ei gymryd.
