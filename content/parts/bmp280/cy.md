<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Mae'r **BMP280** yn mesur gwasgedd aer a thymheredd. Gwasgedd aer yw pwysau'r aer uwch eich pen: tua 1013 hPa ar lefel y môr, a llai po uchaf yr ewch. Felly gall bwrdd sy'n gwybod y gwasgedd gyfrifo ei uchder, tua 1 m am bob 0.12 hPa. Mae'r gwasgedd hefyd yn gostwng cyn tywydd drwg, a dyna pam mae baromedrau'n darogan glaw.

Mae'n eistedd ar fwrdd porffor bach â chwe phin: VCC, GND, SCL, SDA, CSB ac SDO. Nid oes rheolydd, felly mae'n rhedeg ar 3.3 V yn unig: mae 5 V ar VCC yn ei niweidio. Os gadewch CSB yn llonydd mae'n siarad I2C, ar gyfeiriad 0x76, neu 0x77 os clymwch SDO yn uchel. Tynnwch CSB yn isel ac mae'n newid i SPI nes i chi ei ddiffodd: mae SCL yn dod yn gloc, SDA yn ddata i mewn ac SDO yn ddata allan.

Mae'r sglodyn yn dal ei rifau graddnodi ei hun. Mae llyfrgell yn eu darllen unwaith ac yn eu defnyddio i droi pob darlleniad crai yn raddau a phascalau.
