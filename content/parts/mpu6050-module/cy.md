<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Synhwyrydd symudiad chwe echelin yw'r **MPU6050**: cyflymydd tair echelin, sy'n teimlo i ba gyfeiriad y mae disgyrchiant yn tynnu ac felly faint y mae'r bwrdd wedi'i ogwyddo, a gyrosgop tair echelin, sy'n mesur pa mor gyflym y mae'n troi. Mae ganddo synhwyrydd tymheredd hefyd, ac mae'n anfon y cyfan i fwrdd dros I2C.

Mae'n eistedd ar fwrdd bach glas ag ewin wyth pin: VCC, GND, SCL, SDA, XDA, XCL, AD0 ac INT. Mae gan y bwrdd ei reolydd 3.3 V a'i wrthyddion tynnu i fyny ei hun, felly mae'n rhedeg o 3.3 V neu 5 V. Gadewch AD0 yn agored neu'n isel ac mae'n ateb ar gyfeiriad 0x68; clymwch AD0 yn uchel ac mae'n ateb ar 0x69, felly gall dau rannu un bws. Mae INT yn mynd yn uchel pan fydd gan y sglodyn newyddion i'r bwrdd, fel symudiad sydyn. Mae XDA ac XCL ar gyfer ail synhwyrydd y byddech yn anaml yn ei ddefnyddio.

Mae'r sglodyn yn deffro'n cysgu: mae begin() llyfrgell yn ei ddeffro. Mae ei gyflymydd yn darllen hyd at ±2 g yn ddiofyn, ei gyrosgop hyd at ±250 °/s. Mae'n addas ar gyfer robotiaid cydbwyso, lefelau swigen, rheolyddion ystumiau a chownteri camau.
