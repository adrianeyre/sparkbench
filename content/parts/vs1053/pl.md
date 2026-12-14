<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**VS1053** to dekoder MP3 w jednym układzie. Bierze bajty pliku MP3 (albo WAV, Ogg czy MIDI), zamienia je z powrotem w muzykę i odtwarza na gnieździe słuchawkowym, więc płytka musi tylko przekazać plik. Ten moduł ma też gniazdo **karty microSD**, więc pliki leżą na karcie. Na Stanowisku karta ma cztery utwory, od track001.mp3 do track004.mp3: ding-dong, mówioną wiadomość, kuranty Westminster i melodię.

Rozmawia z płytką przez SPI, z trzema pinami wyboru układu: **XCS** do rejestrów poleceń (głośność, tryb, stan), **XDCS** do danych muzyki i **SDCS** do karty. **DREQ** przechodzi w stan HIGH, gdy jest gotowy na więcej danych, a **XRST** w stanie LOW go resetuje. Złącze to VCC, GND, SCK, MISO, MOSI, XCS, XDCS, SDCS, DREQ i XRST, a działa na 3,3 do 5 V.

Nadaje się do odtwarzaczy muzyki, mówiących dzwonków i efektów dźwiękowych. Program używa biblioteki **Adafruit_VS1053** w C albo sterownika **vs1053_syn** w MicroPythonie: uruchom go, ustaw głośność i odtwórz plik po nazwie.
