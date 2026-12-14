<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MPU6050** to sześcioosiowy czujnik ruchu: trójosiowy akcelerometr, który czuje, w którą stronę ciągnie grawitacja, a więc jak bardzo płytka jest przechylona, oraz trójosiowy żyroskop, który mierzy, jak szybko się obraca. Ma też czujnik temperatury i wysyła to wszystko do płytki przez I2C.

Siedzi na małej niebieskiej płytce z ośmiopinowym złączem: VCC, GND, SCL, SDA, XDA, XCL, AD0 i INT. Płytka ma własny stabilizator 3,3 V i rezystory podciągające, więc działa od 3,3 V lub 5 V. Zostaw AD0 otwarty lub w stanie niskim, a odpowie pod adresem 0x68; podłącz AD0 do stanu wysokiego, a odpowie pod 0x69, więc dwa mogą dzielić jedną magistralę. INT przechodzi w stan wysoki, gdy układ ma wiadomość dla płytki, na przykład o nagłym ruchu. XDA i XCL służą do drugiego czujnika, którego rzadko się używa.

Układ budzi się uśpiony: begin() biblioteki go budzi. Jego akcelerometr domyślnie mierzy do ±2 g, a żyroskop do ±250 °/s. Nadaje się do robotów balansujących, poziomnic, sterowania gestami i krokomierzy.
