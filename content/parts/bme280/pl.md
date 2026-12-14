<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**BME280** to mała stacja pogodowa w jednym układzie. Mierzy temperaturę, wilgotność (ile pary wodnej zawiera powietrze, w procentach) i ciśnienie powietrza, z którego da się też obliczyć wysokość nad poziomem morza.

Wygląda jak BMP280 i ma te same sześć pinów: VCC, GND, SCL, SDA, CSB i SDO. Działa tylko na 3,3 V. Mówi przez I2C pod adresem 0x76 (0x77, gdy SDO jest w stanie wysokim) albo przez SPI, gdy CSB zostanie ściągnięty do stanu niskiego. Jego identyfikator układu różni się od identyfikatora BMP280, więc biblioteka do BMP280 nie uruchomi BME280, i odwrotnie.

Tak jak BMP280 mierzy na żądanie (tryb wymuszony) albo sam co jakiś czas (tryb normalny), a biblioteka zamienia jego surowe liczby na prawdziwe jednostki za pomocą liczb kalibracyjnych zapisanych w układzie.
