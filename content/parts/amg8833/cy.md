<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Camera thermol â 64 picsel yw'r **AMG8833** (Grid-EYE): grid 8 × 8 o thermomedrau isgoch y tu ôl i lens fach iawn. Mae'n gweld gwres pobl, anifeiliaid anwes, mygiau a rheiddiaduron o 0 i 80 °C, deg llun yr eiliad, hyd yn oed yn y tywyllwch.

Mae'n eistedd ar fwrdd â VIN, GND, SCL ac SDA, ynghyd ag INT (larwm pan fydd picsel yn mynd heibio lefel benodol) ac AD0. Gydag AD0 yn uchel (fel mae'r bwrdd yn ei adael) mae'n ateb yn y cyfeiriad I2C 0x69; clymwch AD0 i'r ddaear ar gyfer 0x68. Mae pob picsel yn cael ei ddarllen mewn chwarteri gradd; mae thermistor y sglodyn ei hun yn rhoi tymheredd y bwrdd.

Mae'n addas ar gyfer lluniau gwres ar sgrin fach, cyfrifwyr pobl a dod o hyd i bethau cynnes.
