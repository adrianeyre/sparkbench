## title

Einen Hobby-Servo schwenken

## summary

Ein Hobby-Servo dreht sich auf einen Winkel. Ein kleiner MG90S oder ein großer MG996R machen mit einem Signaldraht dieselbe Arbeit.

## complete

Der Servo schwenkt auf 0° und dann auf 180°. Die Platine sendet alle 20 ms einen Impuls, und die Impulsbreite bestimmt den Winkel. Ein kleiner Servo wie der MG90S und ein starker wie der MG996R nutzen dieselben drei Drähte. Der große zieht nur mehr Strom.

## step:add-servo

Setze einen **Hobby-Servo** ein. Ein **Mikroservo MG90S** ist ein guter Anfang; ein **Servo MG996R** oder ein einfacher **Servo** geht auch. Sein Signalbeinchen geht an Pin 9 der Platine. Sein Strombeinchen kommt an den roten Draht und sein Massebeinchen an den schwarzen Draht.

## step:run-it

Drücke **Start**. Der Servo schwenkt einmal pro Sekunde von Anschlag zu Anschlag. Wähle ihn aus, um zu sehen, wie viel Strom er zieht.

## tip:run-it

Drücke **Start**. Der Servo schwenkt auf 0°, wartet und schwenkt dann auf 180°.

## hint:needs-servo

Ziehe einen **Hobby-Servo**, zum Beispiel den Mikroservo MG90S, aus der Schublade **Bauteile**.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:signal-not-on-pin

Das Signalbeinchen des Servos muss sich eine Spalte mit Pin 9 der Platine teilen.

## hint:power-not-to-plus

Das Strombeinchen des Servos muss sich eine Spalte mit dem roten Draht teilen.

## hint:ground-not-to-minus

Das Massebeinchen des Servos muss sich eine Spalte mit dem schwarzen Draht teilen.

## hint:servo-current

Der Servo zieht noch nicht den richtigen Strom.

## hint:servo-still

Der Servo bekommt keinen Strom. Prüfe seine drei Beinchen.

## hint:program-silent

Drücke **Start** und warte einen Moment, bis das Programm das andere Ende erreicht.

## deeper:pulse-width

Ein Hobby-Servo wartet alle 20 ms auf einen Impuls. Ein Impuls von 0,6 ms bedeutet 0°, 1,5 ms bedeutet die Mitte und 2,4 ms bedeutet 180°. Innen dreht sich ein kleiner Motor, bis ein Sensor meldet, dass er diesen Winkel erreicht hat.

## deeper:big-and-small

Der MG90S ist ein kleiner Servo mit Kunststoff- oder Metallgetriebe. Der MG996R ist größer und stärker. Ein großer Servo kann über ein Ampere ziehen, wenn er kräftig drückt, also gib ihm eine eigene Versorgung und nicht den 5-V-Pin der Platine.
