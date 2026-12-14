## title

Wähle einen Sechsfach-Puffer

## summary

Ein Sechsfach-Puffer macht aus der Spannung eines Lichtsensors ein sauberes High oder Low.

## complete

Der Puffer hat die weiche Spannung des Lichtsensors in ein festes High oder Low verwandelt. Bei Tageslicht leuchtet die LED. Der CD4050 und der 74HC4050 kopieren beide den Eingang auf den Ausgang, sechsmal.

## step:add-chip

Ein Lichtsensor (**Fotowiderstand**) und ein 10-kΩ-Widerstand erzeugen eine Spannung, die sich mit dem Licht ändert. Setze einen **Sechsfach-Puffer**-Chip über die Lücke in der Mitte, neben den Sensor. Beide gehen: ein CD4050 oder ein 74HC4050.

## step:add-led

Setze einen 330-Ω-**Widerstand** und eine gelbe **LED** vom Ausgang des Chips zur −-Seite. Drücke **Start**. Es ist hell, also leuchtet die LED.

## hint:needs-gate

Ziehe den Sechsfach-Puffer-Chip aus der Schublade **Bauteile** in die Lücke in der Mitte.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:needs-led

Ziehe eine LED aus der Schublade **Bauteile**.

## hint:led-off-when-it-should-be-on

Die LED ist aus. Prüfe, ob der Chip Strom hat und ob die LED richtig herum sitzt.

## deeper:buffer

Ein Puffer dreht seinen Eingang nicht um wie ein NICHT-Gatter. Er kopiert ihn, aber mit einem starken, sauberen Ausgang. Wähle den Fotowiderstand aus und senke seine **Lichtstärke**: Sobald die Spannung unter die Schaltschwelle des Puffers fällt, springt die LED aus.
