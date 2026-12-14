<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Sglodyn thermomedr digidol yw'r **DS18B20**, wedi'i selio yma mewn tiwb dur di-staen ar gebl diddos fel y gall eistedd mewn dŵr, pridd neu rewgell. Mae'n darllen o −55 i 125 °C, i ±0.5 °C, mewn camau o 0.5 °C i lawr i 0.0625 °C yn dibynnu ar y cydraniad a ddewiswch.

Mae'n siarad ar y bws **1-Wire**: un wifren ddata, **DQ** (melyn), ynghyd â **VDD** (coch) a **GND** (du). Mae'r bwrdd yn dechrau pob neges gyda churiad ailosod, ac mae gan bob stiliwr ei god ROM 64-did ei hun, felly gall llawer o stilwyr rannu un pin. Mae angen gwrthydd tynnu i fyny **4.7 kΩ** ar DQ i'r cyflenwad: dim ond tynnu'r llinell yn isel y mae'r stiliwr a'r bwrdd byth yn ei wneud.

Mae darlleniad 12-did llawn yn cymryd 750 ms. Os darllenwch cyn gofyn am drawsnewidiad, cewch 85 °C, y gwerth y mae'n cychwyn ag ef.
