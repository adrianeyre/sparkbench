<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ten **wyświetlacz OLED** to cienki pasek o szerokości 128 pikseli i wysokości 32. Piksele OLED same wytwarzają światło, więc nie ma podświetlenia.

Rozmawia przez I2C na dwóch przewodach SDA i SCL pod adresem 0x3C. Używa tego samego układu co większy OLED, SSD1306, więc ten sam kod rysuje na nim.

Używa się go do smukłej linii stanu w małych konstrukcjach.
