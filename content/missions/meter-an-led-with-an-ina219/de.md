## title

Eine LED mit dem INA219 messen

## summary

Ein INA219 sitzt im Versorgungspfad und meldet Spannung, Strom und Leistung an ein Board. Miss damit eine LED.

## complete

Dein Leistungsmesser funktioniert. Der ganze Strom der LED fließt durch einen winzigen Shunt-Widerstand im INA219. Der Chip misst die kleine Spannung daran und berechnet den Strom. Er meldet dem Board per I2C die Volt, Milliampere und Milliwatt.

## step:add-meter

Füge einen **INA219 Strom- und Spannungssensor** hinzu. Sein VCC geht an den **5V**-Pin des Boards und sein GND zum schwarzen Draht. Sein SDA geht an **A4** und sein SCL an **A5**. Sein VIN+ geht zum roten Draht und sein VIN− zum Widerstand, damit der Strom der LED durch ihn fließt.

## step:read-power

Drücke **Start** und öffne den **Serieller Monitor**. Das Board gibt die Volt, die Milliampere und die Milliwatt aus. Die LED zieht etwa 20 mA.

## tip:read-power

Drücke **Start** und öffne den **Serieller Monitor**.

## hint:needs-meter

Ziehe einen **INA219 Strom- und Spannungssensor** aus der Schublade **Bauteile**.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:vcc-not-to-5v

VCC des Messgeräts muss sich eine Spalte mit dem **5V**-Pin des Boards teilen.

## hint:gnd-not-to-minus

GND des Messgeräts muss sich eine Spalte mit dem schwarzen Draht teilen.

## hint:sda-not-on-a4

SDA des Messgeräts muss sich eine Spalte mit dem **A4**-Pin des Boards teilen.

## hint:scl-not-on-a5

SCL des Messgeräts muss sich eine Spalte mit dem **A5**-Pin des Boards teilen.

## hint:vinp-not-to-plus

VIN+ des Messgeräts muss sich eine Spalte mit dem roten Draht teilen.

## hint:vinm-not-to-load

VIN− des Messgeräts muss sich eine Spalte mit dem 330-Ω-Widerstand teilen.

## hint:no-reading

Das Board hat keinen Messwert ausgegeben. Drücke **Start** und prüfe die Drähte vom Messgerät.

## hint:led-lit

Der LED-Strom stimmt noch nicht.

## hint:led-not-fed

Kein Strom erreicht die LED. Das Messgerät muss zwischen dem roten Draht und dem Widerstand sitzen.

## deeper:shunt-resistor

Der INA219 hat einen Shunt-Widerstand von 0,1 Ω. 20 mA durch 0,1 Ω lassen nur 2 mV abfallen. Der Verstärker des Chips ist empfindlich genug, das zu lesen, und sendet die Antwort als Zahl per I2C. Weil das Messgerät im Versorgungspfad sitzt, muss es den ganzen Strom der Last tragen.
