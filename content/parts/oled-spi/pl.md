<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ten **wyświetlacz OLED** to ekran 0,96 cala, 128 na 64, ale rozmawia przez SPI zamiast I2C. SPI jest szybsze, więc animacje są płynne.

Ma siedem pinów. D0 to zegar (SCK), a D1 to wejście danych (MOSI). CS wybiera ekran, DC mówi, czy bajt jest poleceniem, czy obrazem, a RES go restartuje.

Używa się go do szybkich wykresów i animacji.
