<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Bu **OLED ekran**, 0,96 inçlik, 128'e 64'lük ekrandır, ama I2C yerine SPI üzerinden konuşur. SPI daha hızlıdır, bu yüzden animasyonlar akıcıdır.

Yedi pini vardır. D0 saat (SCK), D1 veri girişidir (MOSI). CS ekranı seçer, DC bir baytın komut mu resim mi olduğunu söyler ve RES onu yeniden başlatır.

Hızlı grafikler ve animasyonlar için kullanılır.
