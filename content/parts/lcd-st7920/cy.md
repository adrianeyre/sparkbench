<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Mae **LCD graffigol** yn dangos 128 wrth 64 picsel tywyll ar banel llachar wedi'i oleuo o'r tu ôl. Gall ei reolydd ST7920 siarad ar wyth gwifren ddata baralel, neu'n gyfresol ar ddim ond tair.

Ar gyfer y modd cyfresol, clymwch **PSB** i 0 V. Yna mae **RS** yn dod yn ddewis sglodyn (uchel i wrando), mae **R/W** yn cario'r data, a **E** yw'r cloc. Os caiff PSB ei adael yn agored, mae tynnu i fyny'r bwrdd yn cadw'r sgrin yn y modd paralel ac mae'n anwybyddu'r gwifrau cyfresol.

Pwerwch ef o 5 V ar VDD a VSS, a goleuwch y golau cefn o BLA (+) a BLK (−). Mae'r llyfrgell U8g2 yn tynnu i mewn i lun yn y cof, yna'n ei anfon i gyd ar unwaith.

Fe'i defnyddir ar gyfer dewislenni, graffiau a thestun mawr, hawdd ei ddarllen.
