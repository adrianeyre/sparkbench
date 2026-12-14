## title

Einen Lichtmesser auslesen

## summary

Ein BH1750-Lichtmesser sagt einem Board über zwei Drähte, wie hell es ist, in Lux. Baue damit ein Nachtlicht.

## complete

Dein Lichtmesser funktioniert. Der BH1750 misst das Licht und schickt dem Board über I2C eine Zahl, mit den Pins SDA und SCL. Das Board gibt die Lux aus. Fällt das Licht unter 50 lx, schaltet das Programm des Boards die LED ein, wie bei einem Nachtlicht.

## step:add-meter

Füge einen **BH1750**-Lichtmesser hinzu. Sein VCC-Pin geht an den **5V**-Pin des Boards und sein GND-Pin neben den schwarzen Draht. Sein SDA geht an **A4** des Boards und sein SCL an **A5**. Das Board führt sein Programm schon aus.

## step:read-light

Drücke **Start**. Das Board gibt die Lichtstärke aus. Wähle dann den Lichtmesser aus und senke die **Lichtstärke** auf 20 lx. Die LED geht an.

## tip:read-light

Drücke **Start**, wähle dann den Lichtmesser aus und schiebe die **Lichtstärke** nach unten.

## hint:needs-meter

Ziehe einen **BH1750** aus der Schublade **Bauteile**.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:vcc-not-to-5v

VCC des Lichtmessers muss mit dem **5V**-Pin des Boards in einer Spalte liegen.

## hint:gnd-not-to-minus

GND des Lichtmessers muss mit dem schwarzen Draht in einer Spalte liegen.

## hint:sda-not-on-a4

SDA des Lichtmessers muss mit dem Pin **A4** des Boards in einer Spalte liegen.

## hint:scl-not-on-a5

SCL des Lichtmessers muss mit dem Pin **A5** des Boards in einer Spalte liegen.

## hint:no-reading

Das Board hat keinen Lichtwert ausgegeben. Drücke **Start** und prüfe die vier Drähte vom Lichtmesser.

## hint:led-lit

Der LED-Strom stimmt noch nicht.

## hint:light-still-bright

Die LED ist dunkel. Wähle den Lichtmesser aus und senke die **Lichtstärke** unter 50 lx, während die Schaltung läuft.

## deeper:lux-scale

Lux misst, wie viel Licht auf eine Fläche fällt. Ein dunkler Raum hat etwa 1 lx, ein Wohnzimmer etwa 100 lx, ein Büro etwa 500 lx und helle Sonne über 50 000 lx. Ein LDR liefert nur einen sich ändernden Widerstand, aber der BH1750 liefert eine Zahl in echten Einheiten, eingerichtet im Chip.
