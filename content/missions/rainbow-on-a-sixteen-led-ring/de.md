## title

Regenbogen auf einem 16-LED-Ring

## summary

Verwandle einen Ring aus 16 adressierbaren LEDs in einen Regenbogen, der sich dreht. Eine Datenleitung legt die Farbe jeder LED fest.

## complete

Der Regenbogen dreht sich. Jede LED gibt die Daten an die nächste weiter, also erreicht ein Draht alle sechzehn. Jedes adressierbare LED-Bauteil funktioniert genauso: Nur die Anzahl der LEDs ändert sich.

## step:add-ring

Ein USB-Netzteil liefert 5 V an die rote Schiene, und das Board bezieht seinen Strom von dort. Das Board hat ein **C**-Programm, das einen Regenbogen erzeugt. Wähle das Board aus, um es zu lesen.

Füge den **RGB-LED-Ring (16 LEDs)** hinzu, mit einem **330-Ω-Widerstand** von **D6** zu seinem **DIN**. Füge einen **1000-µF-Kondensator** über die Schienen hinzu. Verbinde **VCC** des Rings mit **+** und **GND** mit **−**.

## step:run-it

Drücke **Start**. Alle sechzehn LEDs leuchten in allen Farben des Regenbogens, und die Farben wandern um den Ring.

## tip:run-it

Drücke **Start** und beobachte den Ring.

## hint:needs-ring

Ziehe einen **RGB-LED-Ring (16 LEDs)** aus der Schublade **Bauteile**.

## hint:ring-not-powered

Der Ring braucht **VCC** an der roten **+**-Schiene und **GND** an der blauen **−**-Schiene.

## hint:needs-capacitor

Füge einen **1000-µF-Kondensator** über die Schienen hinzu: **+** an **+**, **−** an **−**.

## hint:ring-dark

Der Ring bleibt dunkel. Prüfe, ob der **330-Ω-Widerstand** von **D6** zu **DIN** geht, nicht zu **DOUT**. Drücke dann **Start**.

## deeper:hue

Das Programm wählt für jede LED eine Farbe nach ihrem Farbton, einer Zahl von 0 bis 255, die um den Farbkreis läuft. LED 0 bekommt die Startzahl und jede weitere LED 16 mehr. Bei jedem Durchlauf rückt die Startzahl ein Stück weiter, und der Regenbogen dreht sich.
