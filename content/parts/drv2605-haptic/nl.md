<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **DRV2605** is een chip die een klein trilmotortje op verschillende manieren laat zoemen. Hij heeft 123 ingebouwde effecten, zoals klikken, zoemen en langzame pulsen.

Hij praat via I2C op adres 0x5A. Verbind SDA en SCL met de I2C-pinnen van het board, met pull-ups.

Kies effecten op nummer, laad ze in zijn reeks en stuur GO. De motor op M+ en M− speelt ze af.

Gebruik de bibliotheek Adafruit_DRV2605 in C, of adafruit_drv2605 in Python.
