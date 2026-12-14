<!-- Mission 116. Words only: the circuit and checks are in which-way-is-the-line.json. -->

## title

Wo ist die Linie?

## summary

Bau eine Liniensensorleiste unter den Roboter. Sie sieht, auf welcher Seite die schwarze Linie liegt, und der Roboter dreht sich zu ihr hin.

## complete

Dein Roboter hat die Linie gefunden und ist ihr bis zum Ende gefolgt. Am Anfang hat nur der Sensor links von der Mitte das Klebeband gesehen. Das Programm hat das linke Rad angehalten, also hat sich der Roboter nach links auf die Linie gedreht.

## step:add-array

Füge die **5-Kanal-Liniensensorleiste** hinzu. Ihre fünf Sensoren sitzen in einer Reihe unter der Vorderseite des Roboters. Jeder Ausgang wird über einer schwarzen Linie HIGH. Ihre Drähte zum Board sind schon da.

## step:find-the-line

Öffne die **Arena** und drücke **Start**. Der Roboter startet knapp rechts neben der Linie. Er sollte sich nach links auf die Linie drehen und ihr dann bis zur Zielzone am Ende folgen.

## tip:find-the-line

Wähle **Arena** über der Werkbank und drücke dann **Start**. Startest du auf der Werkbank, bleibt der Roboter aufgebockt und kann nicht fahren. Wenn das passiert, drücke **Zurücksetzen** und starte noch einmal in der Arena.

## hint:needs-array

Nimm die 5-Kanal-Liniensensorleiste aus der Bauteilleiste.

## hint:array-unpowered

VCC der Leiste muss mit 5V des Boards verbunden sein. Setz die Leiste dorthin, wo der Hinweis es zeigt.

## hint:left-not-on-board

Der Ausgang D2 der Leiste muss mit Pin 3 des Boards verbunden sein. Setz die Leiste dorthin, wo der Hinweis es zeigt.

## hint:middle-not-on-board

Der Ausgang D3 der Leiste muss mit Pin 10 des Boards verbunden sein. Setz die Leiste dorthin, wo der Hinweis es zeigt.

## hint:right-not-on-board

Der Ausgang D4 der Leiste muss mit Pin 11 des Boards verbunden sein. Setz die Leiste dorthin, wo der Hinweis es zeigt.

## hint:missed-the-end

Der Roboter hat das Ende der Linie nicht erreicht. Prüfe, ob du in der Arena gestartet hast.

## hint:lost-the-line

Der Roboter ist von der Linie abgekommen. Prüfe die Drähte der Leiste: Der linke Sensor muss zu Pin 3 gehen und der rechte zu Pin 11.

## deeper:infrared-reflection

Jeder Sensor hat eine Infrarot-LED und einen Lichtsensor nebeneinander. Weißes Klebeband und ein heller Boden werfen das meiste Licht zurück. Schwarzes Klebeband schluckt es. Ein Komparator auf der Leiste macht aus jedem Messwert HIGH (dunkel) oder LOW (hell). Der Regler **Empfindlichkeit** legt fest, wo er umschaltet.
