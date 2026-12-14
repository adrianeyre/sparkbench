<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Modiwl cyfresol Bluetooth yw'r **HC-06**, cefnder symlach yr HC-05. Gwifrwch ef i borth cyfresol bwrdd ac mae'r hyn y mae'r bwrdd yn ei anfon ar TX yn mynd dros Bluetooth i ffôn, ac mae'r hyn y mae'r ffôn yn ei anfon yn cyrraedd RX y bwrdd, ar 9600 baud.

Mae ganddo bedwar Pin (VCC, GND, TXD ac RXD) lle mae gan yr HC-05 chwech: does dim EN na STATE. Dim ond caethwas y gall fod, felly mae'n aros i ffôn neu feistr HC-05 gysylltu ag ef; ni all fyth ddechrau cyswllt ei hun. Mae VCC yn cymryd 3.6 i 6 V ac mae RXD a TXD yn gweithio ar 3.3 V, felly mae TX bwrdd 5 V yn mynd drwy rannwr (1 kΩ a 2 kΩ) i RXD.

Mae'n ateb gorchmynion AT pryd bynnag nad oes dim wedi'i gysylltu, heb fotwm i'w wasgu. Does gan ei atebion ddim diweddiadau llinell: mae `AT` yn rhoi OK, ac mae `AT+NAMEROBOT` yn ei ailenwi ac yn rhoi OKsetname. Mae'n addas ar gyfer prosiectau sy'n cael eu rheoli gan ffôn lle mae'r bwrdd dim ond yn aros i gael ei gysylltu.
