<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Mae'r **modiwl W5500** yn rhoi **Ethernet** â gwifren i fwrdd. Mae'r sglodyn W5500 yn gwneud y gwaith rhwydwaith anodd ei hun; mae'r bwrdd yn siarad ag ef dros **SPI** (SCK, MOSI, MISO a'r dewis sglodyn **SCS**), felly mae pob modiwl ar y bws angen ei Bin CS ei hun. Yma mae ei gebl yn ei gysylltu â'r **rhwydwaith esgus**, lle gall Rhaglen ofyn am gyfeiriad ac anfon ceisiadau gwe nad ydyn nhw byth yn gadael eich porwr.

Mae'r sglodyn yn rhedeg ar **3.3 V**: rhowch bŵer iddo o'r pin **3.3V**, neu o **5V**, y mae ei reoleiddiwr ei hun yn ei ostwng. Peidiwch byth â rhoi 5 V ar y pin 3.3V. Mae ei binnau signal yn hapus â bwrdd 5 V. Mae'n tynnu tua 100 mA, mwy na llawer o rannau.

Defnyddiwch yr Ysgogiad **Cebl Ethernet wedi'i blygio i mewn** i dynnu'r cebl allan: mae'r cyswllt yn mynd i lawr ac mae ceisiadau'n methu. Mae'n addas ar gyfer gorsafoedd tywydd, cofnodwyr data a rheolyddion cartref sydd wedi'u plygio i lwybrydd.
