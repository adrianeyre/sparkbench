## title

Eine Türklingel leiser machen

## summary

Setze einen X2-Sicherheitskondensator über die 12-V-Seite eines Klingeltransformators.

## complete

Der X2-Kondensator sitzt über der 12-V-Seite des Transformators. Er lässt nur wenige Milliampere durch, also ändert sich die Klingel nicht. Echte nehmen elektrisches Rauschen auf. Arbeite nie an echtem Netzstrom: Das hier ist eine Simulation.

## step:add-the-capacitor

Füge einen **X2-Sicherheitskondensator** auf dem Steckbrett hinzu. Verbinde ein Beinchen mit S1 des Transformators und das andere Beinchen mit seinem S2. Stelle seine Kapazität auf 1 µF.

## step:run-it

Drücke **Start**. Die Klingel zieht an wie zuvor. Ein kleiner Strom fließt außerdem durch den Kondensator.

## tip:add-the-capacitor

Führe einen Draht vom Transformator zu einem Loch in derselben Spalte wie jedes Beinchen des Kondensators.

## tip:run-it

Drücke Start und lass es laufen.

## hint:no-capacitor

Füge einen X2-Sicherheitskondensator auf dem Steckbrett hinzu und stelle ihn auf 1 µF.

## hint:across-secondary

Verbinde ein Beinchen mit S1 des Transformators und das andere Beinchen mit seinem S2.

## hint:bell-silent

Die Spule zieht keinen Strom. Läuft die Schaltung?

## hint:capacitor-idle

Der Kondensator führt noch keinen Strom. Prüfe seine Drähte und starte dann.

## deeper:x2-rating

X2-Kondensatoren sind dafür gebaut, am Netz sicher zu versagen: Wenn einer durchbricht, öffnet er sich, statt Feuer zu fangen. Sie sind für 275 V Wechselspannung ausgelegt. Hier sitzt er an 12 V, wo ein 1-µF-Kondensator etwa 4 mA durchlässt, weil der Strom 2π mal die Frequenz mal die Kapazität mal die Spannung ist.
