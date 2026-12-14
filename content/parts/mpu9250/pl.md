<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MPU9250** to dziewięcioosiowy czujnik ruchu: trójosiowy akcelerometr (przechył i potrząsanie), trójosiowy żyroskop (jak szybko się obraca) i trójosiowy kompas (AK8963 w tej samej obudowie), wszystko w jednym układzie.

Płytka GY-9250 ma dziesięć pinów: VCC, GND, SCL, SDA, EDA, ECL, AD0, INT, NCS i FSYNC. Dzięki stabilizatorowi działa od 3 V do 5 V. Odpowiada pod adresem I2C 0x68 albo 0x69, gdy AD0 jest w stanie wysokim. Kompas odpowiada pod 0x0C, gdy płytka włączy obejście (bypass) układu, tak jak robią to biblioteki. NCS jest podciągnięty do stanu wysokiego dla I2C.

Nadaje się do dronów, balansujących robotów i kompasów, które działają nawet przechylone. Na robocie na Arenie czuje prawdziwy przechył, obrót i kierunek robota.
