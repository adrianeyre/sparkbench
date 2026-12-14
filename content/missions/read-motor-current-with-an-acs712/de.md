## title

Motorstrom mit einem ACS712 messen

## summary

Ein ACS712 führt den Strom einer Last und gibt eine Spannung aus, die ihm folgt. Ein Board liest diese Spannung und berechnet den Strom.

## complete

Dein Strommesser funktioniert. Der ganze Strom des Motors fließt durch den ACS712. Sein OUT-Pin ruht bei der halben Versorgung, 2,5 V, und bewegt sich um 185 mV pro Ampere. Das Board liest OUT an seinem Pin A0 und berechnet die Milliampere.

## step:add-motor

Der **ACS712-Stromsensor** sitzt schon auf der Werkbank, mit dem Board verbunden. Sein IP+ liegt am roten Draht und sein IP− wartet auf eine Last. Füge einen **Gleichstrommotor** hinzu. Sein +-Bein kommt in die Spalte, wo der IP−-Draht des ACS712 endet. Sein −-Bein kommt neben den schwarzen Draht.

## step:run-motor

Drücke **Start** und öffne den **Seriellen Monitor**. Der Motor läuft an und das Board gibt seinen Strom in Milliampere aus.

## tip:run-motor

Drücke **Start** und öffne den **Seriellen Monitor**.

## hint:needs-motor

Ziehe einen **Gleichstrommotor** aus der Schublade **Bauteile**.

## hint:short-circuit

Die Seiten + und − sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:motor-not-on-ipm

Das +-Bein des Motors muss sich eine Spalte mit dem Ende des IP−-Drahts des ACS712 teilen.

## hint:motor-not-to-minus

Das −-Bein des Motors muss sich eine Spalte mit dem schwarzen Draht teilen.

## hint:out-not-on-a0

Der OUT-Draht des ACS712 muss den Pin **A0** des Boards erreichen. Er ist schon angeschlossen: Verschiebe ihn nicht.

## hint:no-reading

Das Board hat keinen Messwert ausgegeben. Drücke **Start** und prüfe, ob der Motor an seinem Platz sitzt.

## hint:motor-turns

Der Motorstrom stimmt noch nicht.

## hint:motor-not-fed

Es kommt kein Strom am Motor an. Prüfe, ob beide Beine in den richtigen Spalten stecken.

## deeper:half-supply

Der Sensor kann Strom in beide Richtungen messen, also liegt der Nullstrom in der Mitte seines Bereichs: 2,5 V. Ein 5-A-Bauteil bewegt sich um 185 mV pro Ampere, von etwa 1,6 V bei −5 A bis 3,4 V bei +5 A. Ein Board mit einem 10-Bit-Wandler sieht Stufen von etwa 26 mA.
