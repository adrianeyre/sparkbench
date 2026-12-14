## title

Eine Solarlampe

## summary

Ein Solarmodul macht aus Sonnenlicht Strom. Ein Wechselrichter macht daraus Netzstrom für eine Lampe.

## overview

Ein **Solarmodul** besteht aus vielen **Solarzellen**. Jede Zelle macht aus Licht eine kleine Gleichspannung, etwa ein halbes Volt. Sechzig davon in einer Reihe ergeben etwa 30 V.

Eine Netzlampe braucht Wechselstrom, keinen Gleichstrom. Ein **Wechselrichter** macht aus Gleichstrom Netzwechselstrom.

Bei voller Sonne liefert das Modul viel Leistung, und die Lampe leuchtet. Wenn aber die Sonne untergeht, liefert das Modul nichts, und die Lampe geht aus. Das ist der Haken an Solarstrom.

## components

- **Solarmodul**: 100 W bei voller Sonne.
- **Wechselrichter**: Gleichstrom rein, Netzwechselstrom raus. Er braucht mindestens 21,6 V zum Starten.
- **Lampe**: 25 W.

## circuit

Drücke **Start**. Bei voller Sonne startet der Wechselrichter, und die Lampe leuchtet.

Wähle das Solarmodul aus und schiebe sein **Sonnenlicht** auf 0 herunter, als wäre es Nacht. Die Spannung des Moduls sinkt, der Wechselrichter stoppt, und die Lampe geht aus.

## maths

Die Leistung des Moduls ist seine Spannung mal seinem Strom:

$$ P = V × I = {{ V(panel) * I(panel) : W }} $$

Der Wechselrichter verliert etwas Leistung als Wärme, also muss das Modul mehr liefern, als die Lampe braucht.

## deeper:garden-lights

Eine Solar-Gartenleuchte löst das Nachtproblem mit einem Akku. Tagsüber lädt ihr kleines Modul den Akku. Wenn ein Lichtsensor merkt, dass es dunkel ist, schaltet eine kleine Schaltung eine LED ein, die die ganze Nacht aus dem Akku läuft. LEDs brauchen nur ein paar Hundertstel Watt, also reicht ein winziges Modul.
