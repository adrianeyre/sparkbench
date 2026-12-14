## title

Ein Generator für das Haus

## summary

Bei einem langen Stromausfall kann ein Generator das Haus versorgen. Ein Umschalter sorgt für Sicherheit.

## overview

Ein **Generator** hat einen Motor, der eine Spule in einem Magneten dreht, und macht so Netzwechselstrom.

Du darfst einen Generator nie einfach an die Hausleitungen anschließen. Käme das Netz zurück, würden die beiden gegeneinander arbeiten. Schlimmer noch: Der Generator könnte die Netzkabel auf der Straße unter Spannung setzen, an denen vielleicht gerade jemand arbeitet.

Darum hat das Haus einen **Umschalter**. In einer Stellung verbindet er das Haus mit dem Netz, in der anderen mit dem Generator. Mit beiden kann er es nie verbinden.

## components

- **Netzanschluss**: ausgeschaltet. Es gibt einen Stromausfall.
- **Generator**: läuft.
- **Umschalter**: in der Stellung **Netz**.
- **Lampe**: das Licht im Haus.

## circuit

Drücke **Start**. Das Netz ist aus, also ist das Haus dunkel.

Wähle den Umschalter aus und stelle seine **Stellung** auf **Generator**. Die Lampe leuchtet, gespeist vom Generator.

Kommt das Netz zurück, stelle den Schalter wieder auf **Netz**. Die mittlere Stellung, **Aus**, verbindet das Haus mit keinem von beiden.

## maths

Die Lampe braucht {{ lamp.wattage : W }}. Ein Generator muss mindestens die gesamte Leistung von allem liefern, was im Haus gleichzeitig läuft:

$$ P_total = P_lamp + P_fridge + P_kettle $$

Ein kleiner 2-kW-Generator kann Licht und einen Kühlschrank betreiben, aber keinen Durchlauferhitzer.

## deeper:break-before-make

Ein Umschalter trennt, bevor er verbindet: Er öffnet eine Seite, bevor er die andere schließt, also sind Netz und Generator nie verbunden, nicht einmal für einen Augenblick. Er schaltet Außenleiter und Neutralleiter. Ein automatischer Umschalter macht das von selbst: Er startet den Generator, wenn das Netz ausfällt, und schaltet zurück, wenn es wiederkommt.
