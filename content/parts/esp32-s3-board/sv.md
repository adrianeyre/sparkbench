<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ett **ESP32-S3-kort** är ett snabbt mikrokontrollerkort byggt kring modulen ESP32-S3-WROOM-1. Det har Wi-Fi och Bluetooth, 44 pinnar med 20 analoga ingångar, och PWM på varje GPIO-pinne. Det arbetar med 3,3 V, så koppla inte 5 V-signaler direkt till dess pinnar.

Det har två USB-C-uttag: det ena går via ett USB-till-serie-chip för uppladdning och Seriell monitor, det andra rakt till chipets egen USB. Dess RGB-LED på GPIO 48 är en adresserbar LED: du ställer in dess färg med NeoPixel-kod.

Det är brett, så det täcker de flesta av ett kopplingsdäcks rader. Använd det för Wi-Fi-prylar som behöver många ingångar, programmerade i C eller MicroPython.
