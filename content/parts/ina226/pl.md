<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**INA226** to monitor prądu i mocy. Prąd płynie od IN+ do IN− przez rezystor bocznikowy 0,1 Ω na płytce, a układ mierzy maleńkie napięcie na nim (2,5 µV na jednostkę). Mierzy też napięcie na VBUS, do 36 V (1,25 mV na jednostkę), i mnoży je, żeby podać moc.

Płytka ma osiem pinów: VCC, GND, SCL, SDA, ALE (alarm), VBS, IN+ i IN−. Działa od 2,7 V do 5,5 V i fabrycznie odpowiada pod adresem I2C 0x40; pola lutownicze A0 i A1 wybierają inne. Połącz VBS z IN−, żeby śledzić własne zasilanie obciążenia. ALE przechodzi w stan niski, gdy odczyt przekroczy granicę ustawioną przez płytkę.

Nadaje się do monitorów baterii, ładowarek słonecznych i mierzenia, ile mocy pobiera projekt.
