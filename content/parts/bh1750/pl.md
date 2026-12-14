<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**BH1750** to światłomierz w jednym układzie. Mierzy, jak jasne jest światło, w luksach: od 1 luksa w ciemnym pokoju do 65535 luksów w jasnym słońcu, i wysyła liczbę do płytki przez I2C. W trybie wysokiej rozdzielczości odczytuje co 1 luks (albo co 0,5 luksa w trybie dokładniejszym), a szybszy tryb niskiej rozdzielczości co 4 luksy.

Siedzi na małej niebieskiej płytce z pięciopinowym złączem: VCC, GND, SCL, SDA i ADDR. Maleńki czarny czujnik jest przy dalszej krawędzi. Zostaw ADDR niepodłączony albo w stanie niskim, a odpowie pod adresem 0x23. Podłącz ADDR do stanu wysokiego, a odpowie pod 0x5C, więc dwa układy mogą dzielić jedną magistralę.

Nadaje się do lamp automatycznych, ekranów, które ściemniają się w ciemności, oraz rejestratorów roślin lub pogody, które potrzebują prawdziwych luksów, a nie tylko „jasno” albo „ciemno”.
