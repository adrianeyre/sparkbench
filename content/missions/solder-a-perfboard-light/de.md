## title

Ein Licht auf Lochraster löten

## summary

Eine Lochrasterplatine hat keine versteckten Verbindungen. Löte einen Widerstand und eine LED darauf, verbinde ihre Pads und bring die LED zum Leuchten.

## complete

Deine LED leuchtet. Auf einer Lochrasterplatine ist nichts verbunden, bis du es verbindest. Lötstellen befestigen jedes Beinchen an seinem Pad. Lötbrücken verbinden ein Pad mit dem nächsten. Der Strom ging von der Batterie durch den Widerstand und die LED und zurück.

## step:solder-resistor

Eine **Lochrasterplatine** ist eine Platine aus Kupfer-Pads. Anders als bei einem Steckbrett sind in ihr keine Pads verbunden. Das rote Kabel der Batterie endet auf Pad **b1**. Der Widerstand steht auf den Pads **a1** und **a5**.

Wähle den Widerstand aus und drücke **Löten**, um beide Beinchen zu befestigen. Wähle dann das Werkzeug **Lötbrücke** und klicke Pad **b1**, dann Pad **a1**. Das verbindet das rote Kabel mit dem Widerstand. Drücke **Lötbrücke** noch einmal, um aufzuhören.

## tip:solder-resistor

Wähle den Widerstand aus, drücke **Löten** und verbinde dann mit dem Werkzeug **Lötbrücke** Pad b1 mit Pad a1.

## step:join-led

Die LED steht auf den Pads **a6** und **a7**. Ihr langes Beinchen (die Anode) ist auf **a6**. Wähle die LED aus und drücke **Löten**. Verbinde dann mit dem Werkzeug **Lötbrücke** Pad **a5** mit Pad **a6**. Der Widerstand speist nun die LED.

## tip:join-led

Wähle die LED aus, drücke **Löten** und verbinde dann mit dem Werkzeug **Lötbrücke** Pad a5 mit Pad a6.

## step:close-loop

Ein Kabel ist übrig: das schwarze Kabel der Batterie endet auf Pad **b7**. Verbinde mit dem Werkzeug **Lötbrücke** Pad **a7** mit Pad **b7**. Damit ist der Kreis geschlossen.

## tip:close-loop

Verbinde mit dem Werkzeug **Lötbrücke** Pad a7 mit Pad b7.

## step:run-it

Drücke **Start**. Die LED sollte leuchten. Eine LED fühlt sich mit einem Strom zwischen 5 und 20 mA wohl.

## tip:run-it

Drücke **Start**. Wenn sie nicht leuchtet, prüfe, ob jedes Beinchen angelötet ist.

## hint:resistor-not-joined

Das rote Kabel muss den Widerstand erreichen. Löte beide Beinchen des Widerstands an und überbrücke dann Pad b1 mit Pad a1.

## hint:led-not-joined

Widerstand und LED müssen verbunden sein. Löte die Beinchen der LED an und überbrücke dann Pad a5 mit Pad a6.

## hint:loop-not-closed

Der Kreis ist noch nicht geschlossen. Überbrücke Pad a7 mit Pad b7 und prüfe, ob das kurze Beinchen der LED angelötet ist.

## hint:led-current

Der Strom durch die LED liegt noch nicht im sicheren Bereich.

## hint:led-dark

Es fließt kaum Strom. Drücke **Start** und prüfe, ob jedes Beinchen angelötet ist.

## hint:too-bright

Es fließt zu viel Strom. Wähle den Widerstand aus und nimm einen größeren Wert, zum Beispiel 470 Ω.

## deeper:why-solder

Auf einem Steckbrett halten federnde Klemmen jedes Beinchen und verbinden die Löcher in einem Streifen. Das geht schnell, ist aber nicht von Dauer. Auf einer Lochrasterplatine ist geschmolzenes Lot Kleber und Draht zugleich. Eine Lötstelle hält ein Beinchen für immer an seinem Pad, und eine Brücke trägt Strom von einem Pad zum nächsten.

Lot ist eine Mischung aus Metallen, die bei niedriger Hitze schmilzt. Es fließt über das Kupfer und wird hart. Eine gute Lötstelle glänzt. Eine matte, klumpige leitet vielleicht keinen Strom, das nennt man eine kalte Lötstelle.
