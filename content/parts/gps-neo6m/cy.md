<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Mae'r **modiwl GPS NEO-6M** yn gweithio allan ble mae o signalau lloerennau uwchben. Unwaith yr eiliad mae'n anfon yr hyn y mae'n ei wybod fel llinellau o destun o'r enw brawddegau NMEA dros gyfres ar 9600 baud: yr amser, y dyddiad, y lledred a'r hydred, a faint o loerennau y mae'n eu gweld. Mae pob brawddeg yn dechrau gyda `$` ac yn gorffen gyda swm gwirio, er enghraifft `$GPRMC,093000.00,A,5130.04200,N,…`.

Mae'n eistedd ar fwrdd bach â antena clwt sgwâr lliw haul, sy'n gorfod wynebu'r awyr. Cysylltwch ei TX ag RX y bwrdd (a'i RX â TX y bwrdd os ydych am anfon gosodiadau ato), ac ymunwch â'r daearau. Mae llyfrgell fel TinyGPS++ yn C neu micropyGPS yn Python yn darllen y brawddegau i chi.

Yn yr efelychydd rydych yn dewis ble mae gydag Ysgogiadau **Lledred** a **Hydred**, a faint o loerennau y mae'n eu gweld. Nes bod **Gosodiad lloeren** ymlaen (a'i fod yn gweld o leiaf tair), mae'n anfon yr amser ond dim lleoliad, fel y mae un go iawn dan do.

Mae'n addas ar gyfer tracwyr, mapiau, mesuryddion cyflymder a chlociau sy'n gosod eu hunain o'r lloerennau.
