<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **APDS-9960** besteht aus drei Sensoren in einem kleinen Gehäuse. Er erkennt, wie nah etwas ist (eine Nähezahl von 0, weit weg, bis 255, ganz nah), liest rotes, grünes, blaues und klares Licht und sieht, wenn eine Hand nach oben, unten, links oder rechts wischt. Er spricht über I2C mit einem Board, Adresse 0x39.

Er sitzt auf einer kleinen lila Platine mit einem dunklen länglichen Gehäuse mit zwei Fenstern: eines für eine Infrarot-LED und eines für die Sensoren. Sein Pin INT geht auf low, wenn etwas passiert, etwa eine Geste oder eine nahe Hand. Er läuft nur mit 3,3 V: 5 V an VCC beschädigen ihn.

Er passt zu berührungslosen Schaltern, Lampen, denen du zuwinkst, und Handys, die den Bildschirm ausschalten, wenn du sie ans Ohr hältst.
