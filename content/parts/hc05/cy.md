<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Modiwl cyfres Bluetooth yw'r **HC-05**. Mae testun y mae bwrdd yn ei anfon i'w pin RXD yn dod allan o bin TXD y modiwl y mae wedi'i baru ag ef, a'r ffordd arall, ar 9600 baud. I'r bwrdd, dim ond porth cyfres ydyw.

Mae dau HC-05 yn paru pan fydd ganddynt yr un enw paru a bod un yn feistr a'r llall yn gaethwas. Trowch **Ffôn esgus** ymlaen yng Ngosodiadau caethwas ac mae'n paru â ffôn ffug yn lle hynny. Gallwch ddarllen a theipio testun y ffôn hwnnw yn y Monitor rhwydwaith. Mae'r pin STATE yn UCHEL tra bydd wedi'i baru.

Daliwch EN yn UCHEL wrth iddo bweru i fyny ac mae'n dechrau yn y modd gorchymyn AT ar 38400 baud yn lle hynny. Yna mae'n ateb gorchmynion fel `AT`, `AT+NAME?` ac `AT+ROLE=1`, sy'n newid ei enw a'i rôl. Mae'r bwrdd yn cymryd 3.6 V i 6 V ar VCC, ond mewnbwn 3.3 V yw RXD. O fwrdd 5 V, porthwch RXD trwy ranwr (1 kΩ a 2 kΩ).
