<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Tarian (Shield) ag LCD nodau 16x2 a phum botwm yw **tarian bysellbad LCD**: SELECT, LEFT, UP, DOWN a RIGHT. Mae'n pentyrru ar fwrdd arddull Uno neu Mega, felly rydych chi'n cael sgrin a bysellbad dewislen heb ddim gwifrau o gwbl.

Mae'r LCD yn defnyddio pinnau 8 (RS), 9 (E) a 4 i 7 (D4 i D7), felly mewn C rydych chi'n ysgrifennu `LiquidCrystal lcd(8, 9, 4, 5, 6, 7);`. Mae trimiwr bach yn gosod y cyferbyniad.

Mae'r pum botwm i gyd yn rhannu un pin, A0. Mae pob botwm yn uno A0 â'r ddaear ar bwynt gwahanol ar gadwyn o wrthyddion (ysgol wrthyddion), felly mae pob un yn rhoi foltedd gwahanol. Mae `analogRead(A0)` yn darllen tua 0 ar gyfer RIGHT, 145 ar gyfer UP, 329 ar gyfer DOWN, 505 ar gyfer LEFT, 741 ar gyfer SELECT a 1023 ar gyfer dim un. Mae eich rhaglen yn gwirio ym mha ystod y mae'r rhif.
