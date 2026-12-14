## title

Warmwasser bis zum Morgen

## summary

Eine Zeitschaltuhr schaltet den Heizstab nachts ein, damit das Wasser heiß ist, wenn du aufwachst.

## overview

Viele Häuser erhitzen ihr Wasser in einem Speicher mit einem **Heizstab**: einem großen Heizelement, das im Wasser sitzt.

Strom kann nachts billiger sein. Also schaltet eine **Zeitschaltuhr** den Heizstab spät in der Nacht ein und vor dem Morgen wieder aus. Der Speicher hält das Wasser heiß, bis du es brauchst.

Eine Zeitschaltuhr ist eine Uhr mit Kontakten. Sie schließt sie zu ihrer **Einschaltzeit** und öffnet sie zu ihrer **Ausschaltzeit**, jeden Tag.

## components

- **Netzanschluss**: 230 V Wechselstrom.
- **Zeitschaltuhr**: ein nach 5 Sekunden, aus nach 25 Sekunden.
- **Heizelement**: 3000 W, wie ein Heizstab. Es erwärmt das Wasser auf 80 °C.

## circuit

Drücke **Start**. Die Uhr der Simulation beginnt um Mitternacht. Hier steht jede Sekunde für eine viel längere Zeit in einer echten Nacht.

In den ersten 5 Sekunden bleibt das Wasser kalt. Dann schließt die Zeitschaltuhr, und das Wasser wird heiß. Bei 25 Sekunden öffnet sie, und das Wasser kühlt langsam ab.

Wähle die Zeitschaltuhr aus und ändere ihre Zeiten **Ein um** und **Aus um**.

## maths

Der Heizstab ist so lange an:

$$ t_on = {{ timer.offTime - timer.onTime : s }} $$

Ein 3000-W-Heizstab braucht 3 kW. An Energie sind das 3 kWh für jede Stunde, die er an ist:

$$ E = P × t $$

## deeper:off-peak

Nachttarife kosten weniger für Strom, der nachts verbraucht wird, wenn wenig gebraucht wird. Die Zeitschaltuhr wird oft auf ein paar Stunden vor der Dämmerung gestellt. Ein gut gedämmter Speicher verliert nur wenige Grad am Tag, also ist Wasser, das um 4 Uhr erhitzt wurde, am Abend noch heiß. Viele Speicher haben zusätzlich ein Thermostat, das den Heizstab abschaltet, sobald das Wasser etwa 60 °C erreicht.
