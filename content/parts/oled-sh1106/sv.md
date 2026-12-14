<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Den här **OLED-skärmen** är 1,3 tum tvärs över, lite större än den vanliga på 0,96 tum. Den har 128 gånger 64 pixlar och pratar via I2C.

Dess chip är SH1106, inte SSD1306. SH1106 har 132 kolumner minne och visar kolumn 2 till 129. Om du använder en drivrutin för SSD1306 skiftar bilden två pixlar och lämnar en rand i kanten. Använd SH1106-drivrutinen i stället.

Den används för större text och ikoner.
