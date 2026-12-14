<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ten **wyświetlacz OLED** ma 1,3 cala, trochę więcej niż zwykłe 0,96 cala. Ma 128 na 64 piksele i rozmawia przez I2C.

Jego układ to SH1106, a nie SSD1306. SH1106 ma 132 kolumny pamięci i pokazuje kolumny od 2 do 129. Jeśli użyjesz sterownika do SSD1306, obraz przesunie się o dwa piksele i zostanie pasek na brzegu. Użyj zamiast niego sterownika SH1106.

Używa się go do większego tekstu i ikon.
