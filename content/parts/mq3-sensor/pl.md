<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Moduł **MQ-3** ma czujnik gazu, który wyczuwa **opary alkoholu**. Pod siateczkową nakładką paciorek z dwutlenku cyny jest podgrzewany do kilkuset stopni; im więcej gazu w powietrzu, tym niższy jego opór. Wyczuwa od około 0,05 do 10 mg/L alkoholu w powietrzu.

Moduł ma cztery piny: **VCC** (5 V), **GND**, **AO** i **DO**. **AO** to napięcie na rezystorze obciążającym połączonym szeregowo z czujnikiem, więc rośnie wraz z gazem: odczytaj je przez `analogRead`. **DO** przechodzi w stan niski, gdy AO przekroczy poziom ustawiony niebieskim pokrętłem, co daje prosty alarm bez programu.

Grzałka pobiera około 150 mA, za dużo dla pinu 3,3 V płytki, i potrzebuje około 10 s na rozgrzanie: do tego czasu AO odczytuje wysoko. Alkomaty używają tego samego czujnika, z kalibracją na znanych próbkach. Użyj go w projektach alkomatów i do wykrywania rozlanego alkoholu.
