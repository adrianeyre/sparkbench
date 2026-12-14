<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Radio 2.4 GHz bach yw'r **nRF24L01**. Mae'n anfon negeseuon byr, hyd at 32 beit yr un, i fodiwlau nRF24L01 eraill ar draws ystafell. Mae bwrdd yn ei osod i fyny ac yn trosglwyddo negeseuon iddo dros SPI (CE, CSN, SCK, MOSI ac MISO). Mae ei bin IRQ yn mynd yn ISEL pan fydd neges yn cyrraedd neu pan fydd anfon yn gorffen.

Dim ond pan fyddant yn cytuno ar bopeth y mae dau radio yn clywed ei gilydd: yr un sianel (0 i 125), yr un gyfradd data (250 kbps, 1 Mbps neu 2 Mbps), yr un maint llwyth tâl, a chyfeiriad pum beit y mae'r anfonwr yn ysgrifennu ato ac sydd â phibell ddarllen ar agor arno gan y derbynnydd. Rhaid i'r derbynnydd fod yn gwrando. Pan fydd neges yn mynd drwodd, mae'r derbynnydd yn anfon cydnabyddiaeth yn ôl, fel bod yr anfonwr yn gwybod iddi gyrraedd.

Mae'n rhedeg ar 3.3 V yn unig: mae 5 V yn ei niweidio, er bod ei binnau signal yn derbyn lefelau bwrdd 5 V. Mae anfon yn tynnu pyliau byr o gerrynt, felly rhowch gynhwysydd 10 µF ar draws VCC a GND reit wrth y modiwl. Hebddo, mae'r radio'n ailosod neu'n colli negeseuon. Nid yw ei ewin 2×4 yn ffitio bwrdd bara, felly mae'n eistedd ar y Mainc ac rydych yn gweirio i'w binnau.
