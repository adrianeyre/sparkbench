## title

Einen Getriebe-Schrittmotor ansteuern

## summary

Ein kleiner 28BYJ-48-Schrittmotor braucht mehr Strom, als ein Board-Pin liefert. Eine ULN2003-Treiberplatine steuert ihn für dich.

## complete

Dein Schrittmotor macht eine ganze Umdrehung und dann eine halbe zurück. Das Board sendet vier Pins in einem Muster. Der ULN2003-Treiber verstärkt jeden einzelnen, damit die Spulen des Motors genug Strom bekommen. Die vier LEDs auf dem Treiber leuchten der Reihe nach, während der Motor schaltet. Das Getriebe im Motor macht aus 2048 Schritten eine Umdrehung der Welle.

## step:add-driver

Füge eine **ULN2003-Treiberplatine** hinzu. Ihre Pins IN1 bis IN4 gehen an die Pins 8, 9, 10 und 11 des Boards. Ihr VCC-Pin kommt neben den roten Draht und ihr GND-Pin neben den schwarzen Draht.

## step:add-motor

Füge einen **28BYJ-48-Schrittmotor** hinzu. Seine vier Spulendrähte gehen an die vier Ausgangspins des Treibers: Blau, Rosa, Gelb und Orange. Sein roter Draht geht an die +-Schiene. Drücke **Start**: Der Motor macht eine Umdrehung und dann eine halbe zurück.

## hint:needs-driver

Ziehe eine **ULN2003-Treiberplatine** aus der Schublade **Bauteile**.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:in1-not-on-pin

IN1 des Treibers muss mit Pin 8 des Boards in einer Spalte liegen.

## hint:in4-not-on-pin

IN4 des Treibers muss mit Pin 11 des Boards in einer Spalte liegen.

## hint:vcc-not-to-plus

VCC des Treibers muss mit dem roten Draht in einer Spalte liegen.

## hint:gnd-not-to-minus

GND des Treibers muss mit dem schwarzen Draht in einer Spalte liegen.

## hint:needs-motor

Ziehe einen **28BYJ-48-Schrittmotor** aus der Schublade **Bauteile**.

## hint:red-not-to-plus

Der rote Draht des Motors muss an die +-Schiene gehen.

## hint:blue-not-on-driver

Der blaue Draht des Motors muss mit OUT4 des Treibers in einer Spalte liegen.

## hint:orange-not-on-driver

Der orange Draht des Motors muss mit OUT1 des Treibers in einer Spalte liegen.

## hint:program-silent

Drücke **Start** und warte einen Moment, bis das Board sein Programm startet.

## deeper:why-a-driver

Jede Spule dieses Motors nimmt etwa 100 mA. Ein Board-Pin liefert etwa 20 mA, schafft die Aufgabe also nicht allein. Der ULN2003 enthält sieben Darlington-Transistorschalter. Jeder lässt einen winzigen Pin-Strom einen großen Spulenstrom schalten. Die kleinen LEDs auf der Platine zeigen, welche Spulen an sind.

## deeper:gearing

Der Schrittmotor braucht 32 Schritte für eine Umdrehung. Ein Getriebe im Inneren bremst das 64-fach herunter. Die Welle braucht also 2048 Schritte für eine Umdrehung. Sie dreht langsam, aber mit viel Kraft.
