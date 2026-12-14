<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**INMP441** to cyfrowy mikrofon MEMS na małej okrągłej płytce. Zamiast napięcia wysyła 24-bitowe próbki dźwięku do płytki magistralą I2S: płytka steruje SCK (zegarem bitów) i WS (który kanał, lewy czy prawy), a mikrofon odpowiada na SD.

Jego piny to L/R, WS, SCK, SD, VDD i GND. Gdy L/R jest połączony z GND (albo niepodłączony), nadaje w lewym kanale; gdy L/R jest połączony z VDD, w prawym. Pracuje tylko na 1,8–3,3 V: 5 V go uszkadza. Odczytuj go biblioteką I2S w C albo machine.I2S w MicroPythonie, na płytce z I2S, takiej jak ESP32.

Ustaw **Poziom dźwięku** (dB) i **Wysokość dźwięku** podczas Uruchomienia: odczyt próbek je pokaże. Symulator nigdy nie używa mikrofonu Twojego komputera.
