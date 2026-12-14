<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Modiwl cyfresol Bluetooth Low Energy (BLE, neu Bluetooth 4.0) yw'r **HM-10**. Fel yr HC-05 mae'n pasio porth cyfresol bwrdd ar 9600 baud i ffôn, neu i HM-10 arall, ond mae'n defnyddio'r math mwy newydd, ynni isel o Bluetooth, y mae ffonau'n siarad ag ef drwy apiau ac sy'n defnyddio llawer llai o bŵer.

Gan fod BLE yn fath gwahanol o radio, ni all HM-10 gysylltu â HC-05 na HC-06. Mae ganddo chwe Phin: STATE (HIGH tra bo wedi'i gysylltu), VCC, GND, TXD, RXD a BRK. Mae tynnu BRK yn LOW yn gollwng y cyswllt. Mae VCC yn cymryd 3.6 i 6 V ac mae RXD a TXD yn 3.3 V, felly mae angen rhannwr ar TX bwrdd 5 V.

Mae'n ateb gorchmynion AT tra nad oes dim wedi'i gysylltu: mae `AT+NAME?` yn rhoi OK+NAME: a'i enw, ac mae `AT+ROLE1` yn ei wneud yn ganolog (meistr) sy'n cysylltu â HM-10 arall â'r un enw. Mae'n addas ar gyfer apiau ffôn a phrosiectau batri.
