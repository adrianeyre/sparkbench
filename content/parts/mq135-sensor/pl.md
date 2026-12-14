<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Moduł **MQ-135** ma czujnik gazu, który wyczuwa **amoniak, benzen, dym i dwutlenek węgla (CO2)**. Pod siateczkową nakładką paciorek z dwutlenku cyny jest podgrzewany do kilkuset stopni; im więcej gazu w powietrzu, tym niższy jego opór. Wyczuwa od około 10 do 1000 ppm amoniaku, a świeże powietrze odczytuje się jak około 400 ppm CO2.

Moduł ma cztery piny: **VCC** (5 V), **GND**, **AO** i **DO**. **AO** to napięcie na rezystorze obciążającym połączonym szeregowo z czujnikiem, więc rośnie wraz z gazem: odczytaj je przez `analogRead`. **DO** przechodzi w stan niski, gdy AO przekroczy poziom ustawiony niebieskim pokrętłem, co daje prosty alarm bez programu.

Grzałka pobiera około 150 mA, za dużo dla pinu 3,3 V płytki, i potrzebuje około 20 s na rozgrzanie: do tego czasu AO odczytuje wysoko. Biblioteka MQ135 zamienia odczyt na oszacowanie CO2: świeże powietrze na dworze to około 400 ppm, a powyżej około 1000 ppm w pokoju robi się duszno. Użyj go, by wiedzieć, kiedy pokój potrzebuje świeżego powietrza.
