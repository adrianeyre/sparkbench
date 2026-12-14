<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Meicroffon MEMS digidol ar fwrdd bach crwn yw'r **INMP441**. Yn lle foltedd, mae'n anfon samplau sain 24-did i fwrdd ar y bws I2S: mae'r bwrdd yn gyrru SCK (y cloc did) a WS (pa slot, chwith neu dde), ac mae'r meicroffon yn ateb ar SD.

Ei Binnau yw L/R, WS, SCK, SD, VDD a GND. Gydag L/R i GND (neu wedi'i adael yn agored) mae'n anfon yn y slot chwith; gydag L/R i VDD, y dde. Mae'n rhedeg ar 1.8–3.3 V yn unig: mae 5 V yn ei niweidio. Darllenwch ef â'r llyfrgell I2S mewn C neu machine.I2S mewn MicroPython, ar fwrdd ag I2S fel yr ESP32.

Gosodwch **Lefel sain** (dB) a **Traw y sain** yn ystod Rhediad: mae darllen y samplau yn eu dangos. Nid yw'r efelychydd byth yn defnyddio meicroffon eich cyfrifiadur.
