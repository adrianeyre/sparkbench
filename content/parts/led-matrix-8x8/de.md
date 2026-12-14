<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Diese **RGB-LED-Matrix** hat 64 Farb-LEDs in einem 8-mal-8-Quadrat, alle an einem Datendraht.

Die LEDs sind zeilenweise verkettet. Bei einer Serpentinen-Matrix läuft jede zweite Zeile rückwärts, wie eine Schlange. Bei einer zeilenweisen Matrix laufen alle Zeilen in dieselbe Richtung. Dein Programm muss wissen, welche es ist, um einen Pixel an die richtige Stelle zu setzen.

Bei vollem Weiß kann die ganze Matrix fast 4 A ziehen, nutze für helle Bilder also eine eigene 5-V-Versorgung.
