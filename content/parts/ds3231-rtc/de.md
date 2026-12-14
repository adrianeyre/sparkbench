<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **DS3231** ist eine präzise Echtzeituhr. Wie der DS1307 behält er Datum und Uhrzeit und teilt sie einer Platine über I2C unter Adresse 0x68 mit, und eine CR2032-Knopfzelle hält ihn bei ausgeschaltetem Strom am Zählen. Sein Quarz sitzt im Chip und wird bei Temperaturänderungen nachgeführt, sodass er nur etwa eine Minute pro Jahr abweicht.

Er hat außerdem ein Thermometer, das in Viertelgraden ausgelesen wird, und zwei Alarme. Wenn die Zeit eines Alarms kommt, geht sein INT/SQW-Pin auf LOW, bis das Programm ihn löscht. Das kann eine Platine aufwecken oder einen Summer starten. Anders eingestellt gibt derselbe Pin stattdessen ein Rechtecksignal aus. Der 32K-Pin liefert gleichmäßige 32,768 kHz.

Er läuft mit 3,3 V oder 5 V. Ohne seine Zelle vergisst er bei einem Stromausfall die Zeit und meldet das: `lostPower()` ist wahr, bis ein Programm die Zeit wieder stellt.

Er eignet sich für genaue Uhren, Wecker und Logger, die jeden Messwert mit der Zeit versehen.
