<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Mae gan y **LCD 1602** hwn fwrdd bach ar ei gefn o'r enw bag I2C. Mae'r bag yn troi dwy wifren I2C, SDA ac SCL, yn'r 16 gwifren y mae'r sgrin eu hangen. Felly dim ond pedwar pin y mae'r sgrin yn eu defnyddio: pŵer, daear, SDA ac SCL.

Mae'r bag yn ateb yn y cyfeiriad 0x27 neu 0x3F. Mae ganddo fotwm glas ar gyfer y cyferbyniad, a siwmper y mae'n rhaid iddo fod ymlaen er mwyn i'r golau cefn oleuo.

Fe'i defnyddir ar gyfer testun pan fydd gan fwrdd ychydig o binnau dros ben.
