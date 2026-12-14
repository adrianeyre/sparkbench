<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Synhwyrydd pellter laser yw'r **VL53L0X**. Mae'n anfon curiad o olau laser isgoch anweledig allan ac yn amseru pa mor hir y mae'r golau'n ei gymryd i bownsio'n ôl: ei amser hedfan. Mae hynny'n rhoi'r pellter mewn milimetrau, o ychydig o gentimetrau hyd at tua 2 m, ac nid oes ots ganddo pa liw yw'r targed.

Mae'n eistedd ar fwrdd bach ag ewin chwe phin: VIN, GND, SCL, SDA, GPIO1 ac XSHUT. Mae'n rhedeg o 3.3 V neu 5 V ac yn ateb ar gyfeiriad I2C 0x29. Daliwch XSHUT yn isel ac mae'n diffodd; dyna sut rydych yn rhoi cyfeiriadau gwahanol i ddau synhwyrydd: daliwch un i ffwrdd, newidiwch gyfeiriad y llall, yna gadewch i'r cyntaf gychwyn. Mae GPIO1 yn mynd yn isel pan fydd darlleniad yn barod.

Mae pob darlleniad yn cymryd tua 33 ms yn ddiofyn; mae cyllideb amseru hirach yn rhoi darlleniadau mwy cyson. Mae'n addas ar gyfer synhwyro rhwystrau robot, canfod dwylo a mesur pellteroedd byr yn fanwl.
