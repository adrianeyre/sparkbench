<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ADXL335** er et treakset accelerometer med analoge udgange. X, Y og Z er hver en spænding: **1,65 V** uden træk langs den akse og **0,33 V mere for hvert g** (op til ±3 g). Når den ligger fladt, mærker Z tyngdekraften (1 g, altså ca. 1,98 V), og X og Y viser 1,65 V.

GY-61-printet har fem ben: VCC, X, Y, Z og GND. Dets regulator lader det køre på 3 V til 5 V. Et board læser hver akse med `analogRead`, så der skal ikke bruges noget bibliotek. Hver udgang har chippens egen modstand på 32 kΩ bag sig.

Den passer til hældningsmålere, rystedetektorer og simple spilcontrollere. På en robot i Arena mærker den tyngdekraften, når robotten hælder.
