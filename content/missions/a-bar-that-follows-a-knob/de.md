## title

Ein Balken, der einem Knopf folgt

## summary

Ein Streifen aus 8 adressierbaren LEDs bildet eine Balkenanzeige. Je weiter du den Knopf drehst, desto mehr LEDs leuchten.

## complete

Der Balken folgt dem Knopf. Der Streifen ist eine lange Kette aus LEDs an einer Datenleitung. Längere Streifen funktionieren genauso, brauchen aber viel mehr Strom aus der Versorgung.

## step:add-strip

Ein USB-Netzteil liefert 5 V an die rote Schiene, und ein Knopf ist schon an **A0** angeschlossen. Das Board hat ein **C**-Programm, das einen Balken leuchten lässt. Wähle das Board aus, um es zu lesen.

Füge den **RGB-LED-Streifen** hinzu, mit einem **330-Ω-Widerstand** von **D6** zu seinem **DIN**. Füge einen **1000-µF-Kondensator** über die Schienen hinzu. Verbinde **VCC** des Streifens mit **+** und **GND** mit **−**.

## step:turn-it

Drücke **Start**. Steht der Knopf in der Mitte, leuchtet etwa die Hälfte der LEDs als grüner Balken. Drehe den Knopf hoch und runter: Der Balken wächst und schrumpft.

## tip:turn-it

Drücke **Start** und drehe dann den Knopf.

## hint:needs-strip

Ziehe einen **RGB-LED-Streifen** aus der Schublade **Bauteile**.

## hint:strip-not-powered

Der Streifen braucht **VCC** an der roten **+**-Schiene und **GND** an der blauen **−**-Schiene.

## hint:needs-capacitor

Füge einen **1000-µF-Kondensator** über die Schienen hinzu: **+** an **+**, **−** an **−**.

## hint:strip-dark

Zu wenige LEDs leuchten. Prüfe, ob der mittlere Anschluss des Knopfs an **A0** geht. Prüfe, ob der **330-Ω-Widerstand** von **D6** zu **DIN** geht, nicht zu **DOUT**.

## deeper:current

Jede LED kann bei vollem Weiß etwa 60 mA ziehen. Acht LEDs könnten fast einen halben Ampere ziehen, und ein Streifen mit 60 LEDs sogar 3,6 A. Das Programm stellt eine niedrige Helligkeit ein, und lange Streifen brauchen ein eigenes Netzteil, nicht das Board.
