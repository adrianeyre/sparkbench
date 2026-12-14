## title

Ein Kreuz auf einem LED-Raster

## summary

Ein 8×8-Raster hat 64 adressierbare LEDs. Zeichne eine rote und eine blaue Diagonale, die ein Kreuz bilden.

## complete

Das Kreuz ist gezeichnet. Die 64 LEDs sitzen in einer langen Kette, die sich hin und her schlängelt, deshalb läuft jede zweite Reihe rückwärts. Eine kleine Funktion im Programm macht aus x und y den Platz der LED in der Kette.

## step:add-grid

Ein USB-Netzteil speist 5 V in die rote Schiene. Das Board hat ein **C**-Programm, das zwei Diagonalen zeichnet. Wähle das Board aus, um es zu lesen.

Füge die **RGB-LED-Matrix 8×8** hinzu, mit einem **330-Ω-Widerstand** von **D6** zu ihrem **DIN**. Füge einen **1000-µF-Kondensator** über die Schienen hinzu. Verbinde **VCC** des Rasters mit **+** und **GND** mit **−**.

## step:run-it

Drücke **Start**. Eine rote und eine blaue Diagonale kreuzen sich in der Mitte. Sechzehn LEDs leuchten.

## tip:run-it

Drücke **Start** und sieh dir das Raster an.

## hint:needs-grid

Ziehe eine **RGB-LED-Matrix 8×8** aus der Schublade **Bauteile**.

## hint:grid-not-powered

Das Raster braucht **VCC** an der roten **+**-Schiene und **GND** an der blauen **−**-Schiene.

## hint:needs-capacitor

Füge einen **1000-µF-Kondensator** über die Schienen hinzu: **+** an **+**, **−** an **−**.

## hint:grid-dark

Das Raster ist dunkel. Prüfe, ob der **330-Ω-Widerstand** von **D6** zu **DIN** geht, nicht zu **DOUT**. Drücke dann **Start**.

## deeper:snake

Die Kette als Schlange zu verdrahten spart lange Drähte: Das Ende einer Reihe liegt direkt neben dem Anfang der nächsten. Den Preis zahlt das Programm. In ungeraden Reihen läuft die LED-Nummer von rechts nach links, also zählt die Funktion vom Ende der Reihe rückwärts.
