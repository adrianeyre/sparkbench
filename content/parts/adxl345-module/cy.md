<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Mae'r **ADXL345** yn gyflymydd tair echelin. Mae'n teimlo i ba gyfeiriad y mae disgyrchiant yn tynnu, felly gall bwrdd ddweud faint mae wedi'i ogwyddo, a gall ganfod tap sydyn neu ddau dap ar ei ben ei hun a chodi pin ymyriad.

Mae'n eistedd ar fwrdd bach ag ewin wyth pin: GND, VCC, CS, INT1, INT2, SDO, SDA ac SCL. Gyda CS yn uchel (mae'r modiwl yn ei dynnu i fyny) mae'n siarad I2C: mae SDO yn isel neu'n agored yn ateb ar gyfeiriad 0x53, SDO yn uchel ar 0x1D. Tynnwch CS yn isel ac mae'n siarad SPI yn lle hynny, gydag SDA yn ddata i mewn, SDO yn ddata allan ac SCL yn gloc.

Ei amrediad yw ±2 g, ±4 g, ±8 g neu ±16 g, ac yn y modd cydraniad llawn mae pob cam tua 4 mg. Mae'n addas ar gyfer larymau gogwydd, rheolyddion tap, lefelau swigen a synwyryddion cwympo.
