<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **GP2Y0A21** is een infrarood afstandssensor. Het ene venster straalt een infraroodbundel uit; het andere ziet waar de teruggekaatste vlek landt, en de hoek vertelt hoe ver het voorwerp weg is. Hij zet dat om in een spanning op Vo: ongeveer 0,4 V op 80 cm, oplopend tot ongeveer 2,3 V op 10 cm en tot zijn piek van ongeveer 3,1 V op 7 cm.

De curve is geen rechte lijn: de spanning volgt grofweg één gedeeld door de afstand, dus een bord rekent hem met een formule of een tabel terug naar centimeters. Zijn meetbereik is 10 tot 80 cm. Dichterbij dan ongeveer 7 cm daalt de spanning weer, dus een heel dichtbij voorwerp lijkt verder weg. Houd dingen buiten dat bereik, of monteer de sensor een stukje terug van de rand van je robot.

Hij heeft drie pinnen, Vo, GND en VCC, en werkt op ongeveer 5 V. Lees Vo met analogRead. Hij is geschikt voor obstakeldetectie bij robots, muurvolgen en automatische kranen.
