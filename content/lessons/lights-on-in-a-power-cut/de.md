## title

Licht bei Stromausfall

## summary

Ein Batterie-Notstromgerät lädt am Netz. Fällt das Netz aus, hält seine Batterie das Licht an.

## overview

Bei einem **Stromausfall** fällt das Netz aus. Lampen, Kühlschränke und Router hören auf zu arbeiten.

Ein **Batterie-Notstromgerät** hilft. Solange das Netz da ist, lädt es eine große Batterie. Die Batterie speist einen **Wechselrichter**, der Netzwechselstrom für die Lampen macht.

Fällt das Netz aus, ändert sich für die Lampen nichts. Sie liefen die ganze Zeit aus der Batterie. Die Batterie wird nur nicht mehr geladen.

## components

- **Netzanschluss**: 230 V Wechselstrom.
- **Batterie-Notstromgerät**: eine 24-V-Batterie mit Ladegerät. Seine grüne Leuchte ist an, solange es lädt.
- **Wechselrichter**: macht aus dem Gleichstrom der Batterie Netzwechselstrom.
- **Lampe**: 60 W.

## circuit

Drücke **Start**. Die Lampe leuchtet, und die grüne Ladeleuchte ist an.

Wähle den Netzanschluss aus und entferne das Häkchen bei **Schalter an**, wie bei einem Stromausfall. Die Ladeleuchte geht aus, aber die Lampe bleibt an.

## maths

Die Lampe braucht {{ lamp.wattage : W }}. Der Wechselrichter hat 90 % Wirkungsgrad und braucht selbst 10 W, also liefert die Batterie:

$$ P_battery = (P_lamp + 10) / 0.9 = {{ (lamp.wattage + 10) / 0.9 : W }} $$

Eine 24-V-Batterie mit 100 Ah speichert 2,4 kWh, also könnte sie diese Lampe viele Stunden lang betreiben.

## deeper:ups

Die USV (unterbrechungsfreie Stromversorgung) eines Computers funktioniert so. Eine „Online“-USV betreibt ihre Last immer über den Wechselrichter, also gibt es bei einem Netzausfall gar keine Lücke. Eine günstigere „Standby“-USV betreibt die Last am Netz und schaltet bei einem Ausfall in wenigen Millisekunden auf ihren Wechselrichter um.
