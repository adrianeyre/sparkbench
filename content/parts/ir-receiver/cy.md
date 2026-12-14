<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Mae **derbynnydd IR** yn codi'r golau isgoch (IR) anweledig o reolydd o bell. Dim ond am olau sy'n fflachio 38,000 gwaith yr eiliad (38 kHz) y mae'n gwrando, felly nid yw golau'r haul a lampau yn ei dwyllo. Mae'n tynnu'r fflachio ymaith ac yn rhoi dim ond patrwm y ffrwydradau i chi.

Cromen fach ddu ar dair coes ydyw. Gyda'r gromen tuag atoch, OUT, GND a VCC yw'r coesau, yn y drefn honno. Mae'n gweithio o 2.7 V i 5.5 V. Mae OUT yn eistedd yn UCHEL ac yn mynd yn ISEL cyhyd â bod pob ffrwydrad yn para, felly mae'n **gweithredol isel**.

Mae rheolydd o bell yn anfon **neges IR** yng nghod NEC. Mae'n dechrau â ffrwydrad 9 ms a bwlch 4.5 ms. Yna daw 32 did: y cyfeiriad, y cyfeiriad wedi'i droi wyneb i waered, y gorchymyn, a'r gorchymyn wedi'i droi wyneb i waered. Mae bylchau byr rhwng ffrwydradau yn golygu 0 ac mae bylchau hir yn golygu 1. Tra bydd allwedd yn cael ei dal, mae'r rheolydd yn anfon cod ailadrodd byr yn lle hynny.

Ar y Mainc, mae pob derbynnydd IR nad yw wedi'i orchuddio yn clywed pob neges IR, felly nid oes angen pwyntio dim. Ticiwch ei Osodiad **Wedi'i orchuddio** i roi llaw drosto: yna nid yw'n clywed dim.

Defnyddiwch ef i reoli lampau, robotiaid a dewislenni â rheolydd o bell, neu i adael i un bwrdd anfon negeseuon i un arall gyda LED isgoch.
