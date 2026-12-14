<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ADXL335** er et akselerometer med tre akser og analoge utganger. X, Y og Z er hver en spenning: **1,65 V** uten noe trekk langs den aksen, og **0,33 V mer for hver g** (opptil ±3 g). Når den ligger flatt, kjenner Z tyngdekraften (1 g, altså omtrent 1,98 V), og X og Y leser 1,65 V.

GY-61-kortet har fem pinner: VCC, X, Y, Z og GND. Regulatoren lar den gå på 3 V til 5 V. Et kort leser hver akse med `analogRead`, så du trenger ikke noe bibliotek. Hver utgang har brikkens egen motstand på 32 kΩ bak seg.

Den passer til helningsmålere, ristedetektorer og enkle spillkontrollere. På en robot i Arena kjenner den tyngdekraften når roboten heller.
