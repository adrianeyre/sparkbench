## title

Flipper-Kicker

## summary

Ein Taster und ein Transistor schalten einen 5-V-Hubmagneten, wie den Kicker in einem Flipperautomaten. Eine Diode schützt den Transistor.

## complete

Der Hubmagnet ist eine Spule mit einem Metallstößel. Strom durch die Spule zieht den Stößel mit einem Klick hinein. Wenn du loslässt, schlägt die Spule eine Spannungsspitze aus. Die Diode gibt dieser Spitze einen Weg um die Spule herum, sodass der Transistor keinen Schaden nimmt.

## step:add-solenoid

Füge einen **Hubmagneten** hinzu. Ein **5-V**-Magnet passt zu dieser Batterie. Ein Bein kommt an den roten Draht. Das andere kommt an den Kollektor (C) des Transistors. Drücke **Start**, wähle den Taster aus und benutze **Gedrückt halten**: Der Hubmagnet zieht an.

## step:add-flyback

Füge eine **Diode** parallel zum Hubmagneten hinzu, mit dem Streifen zum roten Draht. Sie fängt die Spitze auf, wenn der Hubmagnet loslässt.

## hint:needs-solenoid

Ziehe einen **Hubmagneten** aus der Schublade **Bauteile**.

## hint:solenoid-not-to-plus

Ein Bein des Hubmagneten muss sich eine Spalte mit dem roten Draht teilen.

## hint:solenoid-not-on-collector

Das andere Bein des Hubmagneten muss sich eine Spalte mit dem Kollektor (C) des Transistors teilen.

## hint:solenoid-current

Der Hubmagnet bekommt noch nicht den richtigen Strom.

## hint:solenoid-off

Der Hubmagnet rührt sich nicht. Wähle den Taster aus und benutze **Gedrückt halten**.

## hint:diode-not-on-coil

Das glatte Ende der Diode muss mit dem Bein des Hubmagneten am Transistor verbunden sein.

## hint:diode-not-to-plus

Das Ende der Diode mit dem Streifen muss den roten Draht erreichen.

## deeper:plunger-force

Der Zug eines Hubmagneten wächst mit dem Strom und der Zahl der Drahtwindungen. Ein 5-V-Hubmagnet wie dieser nimmt etwa 200 mA auf. Ein 12-V-Magnet hat mehr Windungen dünneren Drahts, also zieht er an einer höheren Versorgung stärker.
