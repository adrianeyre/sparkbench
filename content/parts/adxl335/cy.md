<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Cyflymiadur tair echelin ag allbynnau analog yw'r **ADXL335**. Mae pob un o X, Y a Z yn foltedd: **1.65 V** heb ddim tynfa ar hyd yr echelin honno, a **0.33 V yn fwy am bob g** (hyd at ±3 g). Wrth orwedd yn fflat, mae Z yn teimlo disgyrchiant (1 g, felly tua 1.98 V) ac mae X ac Y yn darllen 1.65 V.

Mae gan fwrdd GY-61 bum pin: VCC, X, Y, Z a GND. Mae ei reolydd yn gadael iddo redeg o 3 V i 5 V. Mae bwrdd yn darllen pob echelin ag `analogRead`, felly nid oes angen llyfrgell. Mae gwrthiant 32 kΩ y sglodyn ei hun y tu ôl i bob allbwn.

Mae'n addas ar gyfer mesuryddion gogwydd, synwyryddion ysgwyd a rheolyddion gêm syml. Ar robot yn yr Arena mae'n teimlo disgyrchiant wrth i'r robot ogwyddo.
