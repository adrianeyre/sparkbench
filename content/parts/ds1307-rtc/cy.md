<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Cloc amser real yw'r **DS1307**: sglodyn sy'n cyfrif eiliadau, munudau, oriau, dyddiau, misoedd a blynyddoedd, ac yn dweud y dyddiad a'r amser wrth fwrdd dros I2C ar gyfeiriad 0x68. Mae cloc bwrdd ei hun yn dechrau o'r newydd o ddim bob tro y caiff ei droi ymlaen. Mae hwn yn dal ati.

Mae'n eistedd ar fwrdd bach glas â daliwr ar gyfer cell arian CR2032. Tra bod pŵer y bwrdd ymlaen, mae'r cloc yn rhedeg o VCC. Pan fydd y pŵer yn mynd, mae'n parhau o'r gell, felly mae'r amser yn dal yn gywir pan fyddwch yn troi ymlaen eto. Tynnwch y gell allan (diffoddwch **Cell arian wedi'i gosod**) ac mae'r amser yn cael ei golli ar bob toriad pŵer: mae'r cloc yn dechrau eto, wedi'i stopio, ar 1 Ionawr 2000, nes bod Rhaglen yn ei osod.

Yn yr efelychydd, mae'r cloc yn dechrau gyda'r dyddiad a'r amser go iawn pan fydd y Rhediad yn dechrau, ac yn cyfrif ar gyflymder y Rhediad. Gall ei Bin SQW roi ton sgwâr, 1 Hz ar gyfer colon sy'n tician ar wyneb cloc. Mae angen tua 5 V arno: islaw 1.25 gwaith ei gell 3 V (tua 3.75 V) mae'n newid i'r gell ac yn rhoi'r gorau i ateb, felly nid yw cyflenwad 3.3 V yn ddigon.

Mae'n addas ar gyfer clociau, amseryddion a logwyr data sy'n gorfod cofio'r amser pan fyddant wedi'u datgysylltu.
