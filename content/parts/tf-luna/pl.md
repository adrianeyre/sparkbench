<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TF-Luna** to mały lidar: wysyła impulsy niewidzialnego światła podczerwonego i mierzy czas ich powrotu, żeby zmierzyć odległość od **0,2 do 8 m**, 100 razy na sekundę. Podaje też, jak silne było odbicie, i własną temperaturę.

Jego sześciożyłowy kabel ma 5V, RXD/SDA, TXD/SCL, GND, CONFIG i MUX. Działa od 3,7 V do 5,2 V, ale jego linie sygnałowe mają 3,3 V. Gdy CONFIG jest niepodłączony, wysyła 9-bajtową ramkę na TXD z prędkością 115200 bodów (zaczyna się od 0x59 0x59). Gdy CONFIG jest połączony z GND, staje się zamiast tego urządzeniem I2C pod adresem 0x10; nie ma własnych rezystorów podciągających, więc magistrala ich potrzebuje.

Nadaje się do czujników parkowania, dronów, które utrzymują wysokość, i robotów, które robią mapę pokoju. Na robocie na Arenie mierzy prawdziwą odległość przed nim.
