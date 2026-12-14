<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**N20-gearmotoren med encoder** er en lille DC-motor med en gearkasse og en sensor, der tæller, hvor langt den drejer. En magnet på motoren passerer to Hall-sensorer og giver pulser på kanal A og B: 3 for hver motoromdrejning, 300 for hver omdrejning af udgangsakslen.

At tælle pulserne fortæller dig, hvor langt et hjul har drejet, og at sammenligne A med B fortæller dig, hvilken vej. Selve motoren skal have en driver som TB6612FNG.

Den bruges til robothjul, der skal køre en nøjagtig afstand.
