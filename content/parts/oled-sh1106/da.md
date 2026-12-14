<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Denne **OLED-skærm** er 1,3 tommer på tværs, lidt større end den sædvanlige på 0,96 tommer. Den har 128 gange 64 pixel og taler over I2C.

Dens chip er SH1106, ikke SSD1306. SH1106 har 132 kolonner hukommelse og viser kolonne 2 til 129. Bruger du en driver til SSD1306, flytter billedet sig to pixel og efterlader en stribe i kanten. Brug SH1106-driveren i stedet.

Den bruges til større tekst og ikoner.
