<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Eine **pH-Sonde mit Platine** misst, wie sauer oder basisch Wasser ist. Die Sonde ist eine Glaselektrode an einem Kabel zu einer BNC-Buchse; die Platine macht aus ihrer winzigen Spannung eine, die ein Board an PO lesen kann: etwa 2,5 V bei pH 7 (neutral), 0,18 V mehr für jede pH-Einheit saurer und 0,18 V weniger für jede Einheit basischer, bei 5 V Versorgung.

Ihre sechs Pins an der Stiftleiste sind TO, DO, PO, G, G und V+. Verbinde V+ mit 5 V, ein G mit Masse und PO mit einem analogen Pin; berechne den pH-Wert als 7 + (2,5 − Volt) ÷ 0,18. TO liefert eine Spannung von einem Thermistor, die steigt, wenn das Wasser wärmer wird, und DO geht auf high, sobald der pH-Wert die Grenze erreicht, die du mit dem Trimmer der Platine einstellst (die Einstellung **pH-Grenzwert**).

Stelle während eines Starts den **pH-Wert** (0–14) und die **Temperatur** des Wassers ein. Echte Sonden müssen in Pufferlösungen kalibriert werden; hier ist die Kurve exakt.
