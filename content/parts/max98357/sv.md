<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MAX98357** är en liten klass D-förstärkare med I2S-ingång. Ett kort skickar ljudet till den som tal, sampel för sampel, över tre trådar: bitklockan (**BCLK**), vänster-höger-klockan (**LRC**, även kallad ordval) och datan (**DIN**). Chipet gör om talen till ljud igen och driver en högtalare på 4 till 8 Ω med upp till 3 W, utan andra delar och utan analoga kablar som kan fånga upp brum.

Den sitter på ett litet kort med en sjustifts kontaktlist (LRC, BCLK, DIN, GAIN, SD, GND och Vin) och en tvåpolig skruvplint för högtalaren. Den går på 2,5 till 5,5 V. **SD** väljer vad den spelar via sin spänning: öppen, medelvärdet av vänster och höger kanal; kopplad till Vin, vänster; genom ett motstånd, höger; kopplad till GND stängs den av. **GAIN** bestämmer ljudstyrkan: öppen är 9 dB, till GND 12 dB, till Vin 6 dB, och genom 100 kΩ till GND eller Vin 15 dB eller 3 dB.

Den passar för ESP32-projekt som pratar eller spelar ljud: larm, ljudeffekter, tal och internetradio. BCLK och LRC får inte förväxlas, och DIN går till stiftet som kortet skickar på.
