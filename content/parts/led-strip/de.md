<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **RGB-LED-Streifen** ist ein langer, biegsamer Streifen aus Farb-LEDs, jede über einen Datendraht auf ihre eigene Farbe gesetzt. In Sparkbench kannst du 8 bis 60 LEDs wählen.

Bei vollem Weiß zieht jede LED bis zu 60 mA. Ein Streifen mit 60 zieht 3,6 A, weit mehr, als der 5-V-Pin eines Boards liefern kann. Ein langer Streifen braucht seine eigene Versorgung, deren Masse mit der Masse des Boards verbunden ist.

Von einem 3,3-V-Board ist das Datensignal für einen 5-V-Streifen nur gerade hoch genug. Es kann funktionieren, oder die Farben flackern.
