<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Potensiomedr digidol yw'r **MCP4131**. Mae ganddo drac gwrthydd o P0A i P0B a sychwr, P0W, sy'n llithro ar ei hyd, yn union fel nob. Mae bwrdd yn symud y sychwr dros SPI yn lle llaw. Mae 129 safle: mae 0 yn rhoi'r sychwr ar P0B a 128 ar P0A, ac mae'n dechrau yn y canol. Mae'r trac cyfan yn 5 kΩ, 10 kΩ, 50 kΩ neu 100 kΩ, wedi'i ddewis gan osodiad Gwrthiant y rhan.

Sglodyn 8 pin ydyw. CS, SCK ac SDI/SDO yw ei binnau SPI, ac mae VSS a VDD yn ei bweru o 1.8 V i 5.5 V. I osod y sychwr, tynnwch CS yn LOW ac anfonwch ddau feit: 0x00, yna'r safle. Mae un beit o 0x04 yn ei symud un cam i fyny, a 0x08 un cam i lawr. Rhaid i bennau'r trac aros rhwng VSS a VDD.

Defnyddiwch ef lle dylai rhaglen droi'r nob: rheolydd sain, cyferbyniad sgrin, neu gynnydd mwyhadur.
