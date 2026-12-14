<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Bwrdd bach iawn wedi'i adeiladu o amgylch yr ATtiny85, sglodyn wyth pin, yw **bwrdd arddull Digispark**. Nid oes ganddo soced USB: mae pen y bwrdd wedi'i siapio fel plwg USB, felly mae'n mynd yn syth i mewn i gyfrifiadur.

Mae ganddo chwe phin, P0 i P5, a dim porth cyfresol. Yn lle hynny, mae'r llyfrgell DigiKeyboard yn ei wneud yn **fysellfwrdd USB**: gall Rhaglen deipio testun a gwasgu bysellau ar y cyfrifiadur. Mae DigiKeyboard.delay yn aros gan gadw'r USB yn fyw.

Mae P3 a P4 yn cario'r signalau USB; mae gan P3 dynnu i fyny 1.5 kΩ, felly mae'n darllen HIGH heb ddim wedi'i gysylltu. Mae ei LED ar P1. Pwerwch ef o USB, neu â 7–16 V ar VIN.
