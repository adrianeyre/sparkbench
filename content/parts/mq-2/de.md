<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Das **Gassensormodul MQ-2** erkennt **Rauch** und brennbare Gase wie Flüssiggas, Propan, Methan und Wasserstoff, von etwa 200 bis 10000 ppm. Es gehört zur MQ-Familie: dieselbe Platine und dieselben Pins wie MQ-7 und MQ-135, aber sein Sensorelement ist auf Rauch und Brenngase abgestimmt.

Unter der Gitterkappe heizt ein Heizelement ein Zinnoxid-Element auf; berührt Gas es, sinkt sein Widerstand und die Spannung an AO steigt. Die Heizung braucht etwa 150 mA bei 5 V und etwa 20 Sekunden, bevor die Messwerte etwas bedeuten. DO geht auf low, wenn AO die Schwelle überschreitet, die du mit dem blauen Trimmer einstellst.

Es ist nur zum Lernen da: Benutze es niemals statt eines richtigen Rauch- oder Gasmelders.
