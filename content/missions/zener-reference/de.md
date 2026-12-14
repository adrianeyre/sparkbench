## title

Eine Z-Dioden-Referenz

## summary

Eine Z-Diode hält eine stabile Spannung. Jede Z-Diode hat ihren eigenen Wert, etwa 3,3 V, 5,1 V oder 12 V.

## complete

Die Z-Diode hielt über sich eine stabile Spannung, und der Widerstand nahm den Rest der 18 V. Jede Z-Diode hält ihre eigene Zahl: eine mit 3,3 V hält etwa 3,3 V, eine mit 12 V etwa 12 V. Eine TVS-Diode ist eine robuste Z-Diode, die eine Schaltung vor Spannungsspitzen schützt.

## step:add-zener

Die Quelle ist eine **Gleichspannungsquelle**, eingestellt auf 18 V. Ein 470-Ω-Widerstand führt zu einer leeren Spalte. Setze eine **Z-Diode** von dieser Spalte nach − ein, verkehrt herum: Ihr Streifen geht zum Widerstand. Eine **5,1-V-Z-Diode** ist ein guter Anfang. Eine **3,3-V-**, **4,7-V-**, **6,2-V-**, **9,1-V-**, **12-V-Z-Diode** oder eine **TVS-Diode** geht auch. Drücke **Start**.

## step:add-led

Setze die **LED** hinter den 1-kΩ-Widerstand. Ihr langes Beinchen kommt an den Widerstand. Drücke **Start**. Die LED leuchtet von der stabilen Spannung, die die Z-Diode erzeugt.

## hint:needs-zener

Ziehe eine Z-Diode aus der Schublade **Bauteile** auf die Platine.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:zener-not-to-minus

Das glatte Ende der Z-Diode (die Anode) muss an die −-Schiene.

## hint:zener-not-to-resistor

Der Streifen der Z-Diode (die Kathode) muss mit dem 470-Ω-Widerstand eine Spalte teilen.

## hint:zener-current

Der Strom der Z-Diode stimmt noch nicht.

## hint:zener-not-holding

Die Z-Diode leitet nicht in Sperrrichtung. Ihr Streifen muss zum Widerstand zeigen, und die Quelle muss 18 V liefern.

## hint:zener-voltage

Die Spannung an der Z-Diode stimmt noch nicht.

## hint:zener-high

Die Spannung ist zu hoch. Sitzt die Z-Diode richtig herum?

## hint:needs-led

Ziehe eine LED aus der Schublade **Bauteile** auf die Platine.

## hint:led-not-in-place

Die LED geht vom 1-kΩ-Widerstand nach −, mit dem langen Beinchen am Widerstand.

## hint:led-current

Der LED-Strom stimmt noch nicht.

## hint:led-dark

Die LED ist dunkel. Sitzt sie richtig herum?

## hint:supply-not-18

Wähle die Quelle aus und stelle ihre **Spannung** auf 18 V.

## deeper:zener-share

Falsch herum verhält sich eine Z-Diode wie jede Diode: Sie leitet bei etwa 0,7 V. Richtig herum sperrt sie, bis die Spannung über ihr den Nennwert erreicht, dann leitet sie kräftig und hält diese Spannung. Der Widerstand nimmt die Differenz: Bei einer 5,1-V-Z-Diode an 18 V liegen 12,9 V am 470-Ω-Widerstand, also fließen etwa 27 mA.
