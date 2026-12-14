<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Mesurydd golau ar sglodyn yw'r **BH1750**. Mae'n mesur pa mor llachar yw'r golau mewn lux, o 1 lux mewn ystafell dywyll hyd at 65535 lux mewn haul llachar, ac yn anfon y rhif i fwrdd dros I2C. Yn y modd cydraniad uchel mae'n darllen mewn camau o 1 lux (neu 0.5 lux yn y modd manylach); mae'r modd cydraniad isel cyflymach yn darllen mewn camau o 4 lux.

Mae'n eistedd ar fwrdd bach glas â phennawd pum pin: VCC, GND, SCL, SDA ac ADDR. Mae'r synhwyrydd du bach yn agos at yr ymyl bellaf. Gadewch ADDR yn agored neu'n isel ac mae'n ateb yn y cyfeiriad 0x23; clymwch ADDR yn uchel ac mae'n ateb yn 0x5C, felly gall dau rannu un bws.

Mae'n addas ar gyfer lampau awtomatig, sgriniau sy'n pylu yn y tywyllwch, a chofnodwyr planhigion neu dywydd sydd angen lux go iawn, nid dim ond "golau" neu "tywyll".
