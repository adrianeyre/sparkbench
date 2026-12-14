<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**DRV2605** to układ, który sprawia, że mały silnik wibracyjny brzęczy na różne sposoby. Ma wbudowane 123 efekty, takie jak kliknięcia, brzęczenia i powolne pulsowania.

Rozmawia przez I2C pod adresem 0x5A. Połącz SDA i SCL z pinami I2C płytki, z rezystorami podciągającymi.

Wybierz efekty po numerze, wczytaj je do jego sekwencji i wyślij GO. Silnik na M+ i M− je odtworzy.

Użyj biblioteki Adafruit_DRV2605 w C albo adafruit_drv2605 w Pythonie.
