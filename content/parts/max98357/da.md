<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MAX98357** er en lille klasse D-forstærker med I2S-indgang. Et board sender den lyd som tal, sample for sample, over tre ledninger: bitclocken (**BCLK**), venstre-højre-clocken (**LRC**, også kaldet word select) og dataene (**DIN**). Chippen gør tallene til lyd igen og driver en højttaler på 4 til 8 Ω med op til 3 W, uden andre dele og uden analoge ledninger, der kan opfange brum.

Den sidder på et lille print med en syvstiftet liste (LRC, BCLK, DIN, GAIN, SD, GND og Vin) og en dobbelt skrueterminal til højttaleren. Den kører på 2,5 til 5,5 V. **SD** vælger ud fra sin spænding, hvad den spiller: åben, gennemsnittet af venstre og højre kanal; bundet til Vin, venstre; gennem en modstand, højre; bundet til GND, slukker den. **GAIN** bestemmer lydstyrken: åben er 9 dB, til GND 12 dB, til Vin 6 dB og gennem 100 kΩ til GND eller Vin 15 dB eller 3 dB.

Den passer til ESP32-projekter, der taler eller spiller lyd: alarmer, lydeffekter, tale og internetradio. BCLK og LRC må ikke byttes om, og DIN går til det ben, boardet sender på.
