## title

Knopf-Messgerät auf einem kleinen OLED

## summary

Ein Knopf stellt eine Zahl von 0 bis 1023 ein. Zeige sie auf einem schmalen OLED, das nur 32 Punkte hoch ist, mit einem Balken, der sich entsprechend füllt.

## complete

Der kleine Bildschirm folgt dem Knopf. Jedes OLED an dieser Verkabelung würde funktionieren: Alle teilen sich vier Drähte, Strom, Masse, SCL und SDA, und das Programm wählt die Bildschirmgröße.

## step:add-oled

Das Board hat ein **C**-Programm, und ein Knopf ist schon an **A0** angeschlossen. Wähle das Board aus, um das Programm zu lesen.

Füge ein **OLED 128×32** hinzu. Jedes kleine OLED aus der Schublade **Bauteile** geht, aber nimm dieses. Verbinde **GND** mit **GND**, **VCC** mit **5V**, **SDA** mit **A4** und **SCL** mit **A5**.

## step:turn-it

Drücke **Start**. Die Zahl und der Balken folgen dem Knopf. Drehe den Knopf ganz auf: Der Balken füllt den Bildschirm.

## tip:turn-it

Drücke **Start** und drehe dann den Knopf auf.

## hint:needs-oled

Ziehe ein **OLED 128×32** aus der Schublade **Bauteile**.

## hint:oled-not-wired

Das OLED braucht vier Drähte: **GND** an **GND**, **VCC** an **5V**, **SDA** an **A4** und **SCL** an **A5**.

## hint:oled-blank

Der Bildschirm zeigt noch nichts. Prüfe, dass **SDA** und **SCL** nicht vertauscht sind, und drücke dann **Start**.

## deeper:sizes

Das OLED 128×32 hat 128 Punkte in der Breite und 32 in der Höhe: halb so hoch wie das gängige 128×64. Es nutzt denselben Chip und dieselben vier Drähte. Nur das Programm ändert sich: Dort steht 32 statt 64.
