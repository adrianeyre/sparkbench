<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **AD8232-Herzmonitor** ist eine kleine rote Platine, die das elektrische Signal des Herzens misst, ein EKG (Elektrokardiogramm). Drei Klebepads auf der Haut, verbunden mit ihrer 3,5-mm-Buchse, nehmen ein paar Tausendstel Volt auf; der AD8232-Chip verstärkt und filtert sie zu einer Kurve an seinem Pin OUTPUT.

Die Kurve zeigt die Form jedes Schlags: eine kleine P-Welle, die hohe, spitze R-Zacke und eine runde T-Welle. Lies OUTPUT mit analogRead ein paar hundert Mal pro Sekunde, oder sieh sie dir im Seriellen Plotter an. LO+ und LO− gehen auf HIGH, wenn sich ein Pad löst, so kann ein Programm ein lockeres Pad von einer flachen Linie unterscheiden. Ziehst du SDN auf LOW, schläft er. Er läuft mit 3,3 V.

Er ist nur zum Lernen da, nicht für medizinische Zwecke.
