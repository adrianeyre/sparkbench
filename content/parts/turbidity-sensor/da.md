<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **turbiditetssensor** fortæller, hvor uklart vand er. Inde i dens klare føler lyser en infrarød LED hen over et mellemrum mod en fototransistor: Mudder og partikler i vandet blokerer lyset, så mindre kommer igennem.

Dens tre ben er OUT, VCC (5 V) og GND. OUT er ca. 4,2 V i klart vand (0 NTU) og falder til ca. 2,6 V ved 3000 NTU, langs kurven NTU = −1120,4 V² + 5742,3 V − 4352,9. Forbind OUT til et analogt ben. På en lavere forsyning bliver spændingerne mindre i samme forhold.

Indstil **Vandets turbiditet** i NTU under en kørsel: skyllevand fra en opvaskemaskine og mudrede damme måler hundreder til tusinder.
