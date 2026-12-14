<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Mae'r **MAX6675** yn darllen **thermocwpl math K**: dau fetel gwahanol wedi'u weldio ynghyd ar y blaen, sy'n gwneud foltedd bach iawn, tua 41 µV y radd. Mae'r sglodyn yn ei fwyhau, yn cywiro ar gyfer tymheredd ei derfynellau ei hun, ac yn ei droi'n rhif o **0 i 1023.75 °C** mewn chwarter graddau.

Dim ond anfon y mae'n ei wneud, dros SPI: mae'r bwrdd yn tynnu **CS** yn isel ac yn clocio 16 did allan o **SO** gydag **SCK**. Mae did 2 wedi'i osod pan fydd y thermocwpl yn agored, wedi'i ddatgysylltu neu wedi torri, ac mae'r llyfrgell wedyn yn darllen NaN. Mae darlleniad newydd yn barod bob 0.22 eiliad.

Mae thermocyplau'n mesur lle mae synwyryddion eraill yn toddi: poptai, odynau, ysmygwyr, heyrn sodro a ffroenellau argraffyddion 3D.
