<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Moduł **MQ-7** ma czujnik gazu, który wyczuwa **tlenek węgla (CO)**. Pod siateczkową nakładką paciorek z dwutlenku cyny jest podgrzewany do kilkuset stopni; im więcej gazu w powietrzu, tym niższy jego opór. Wyczuwa od około 20 do 2000 ppm.

Moduł ma cztery piny: **VCC** (5 V), **GND**, **AO** i **DO**. **AO** to napięcie na rezystorze obciążającym połączonym szeregowo z czujnikiem, więc rośnie wraz z gazem: odczytaj je przez `analogRead`. **DO** przechodzi w stan niski, gdy AO przekroczy poziom ustawiony niebieskim pokrętłem, co daje prosty alarm bez programu.

Grzałka pobiera około 150 mA, za dużo dla pinu 3,3 V płytki, i potrzebuje około 30 s na rozgrzanie: do tego czasu AO odczytuje wysoko. Prawdziwy MQ-7 ma przełączać grzałkę między 5 V a 1,4 V; ten trzyma ją włączoną, tak jak używa się większości modułów hobbystycznych. Użyj go jako ostrzeżenia przed tlenkiem węgla w pobliżu kotła czy ogrzewacza, nigdy jako jedynego alarmu w domu.
