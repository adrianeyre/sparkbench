<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **AHT20** ist ein günstiger Temperatur- und Feuchtigkeitssensor. Er misst die Temperatur auf etwa ±0,3 °C genau und die Feuchtigkeit auf etwa ±2 %. Das reicht für ein Zimmer, einen Schrank oder einen Blumentopf.

Er hat vier Pins: VIN, GND, SCL und SDA. Er läuft mit 2,2 V bis 5,5 V und antwortet immer unter der I2C-Adresse 0x38, also passt nur einer an einen Bus. Eine Platine bittet ihn zu messen, wartet etwa 80 ms, solange ein Busy-Flag gesetzt ist, und liest dann Temperatur und Feuchtigkeit zusammen aus.

Er ersetzt den älteren AHT10, und Bibliotheken für den einen funktionieren meist auch mit dem anderen.
