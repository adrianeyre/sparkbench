<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **Durchflusssensor** sitzt in einem Wasserrohr. Das Wasser dreht einen kleinen Rotor mit einem Magneten darin, und ein Hall-Sensor außerhalb des Rohrs schaltet jedes Mal, wenn der Magnet vorbeikommt.

Sein gelber Draht pulst 7,5-mal pro Sekunde für jeden Liter pro Minute, 450 Impulse sind also ein Liter. Ein Board zählt die Impulse, meist mit einem Interrupt. Rot ist die Versorgung (5 bis 18 V) und Schwarz ist Masse. Er steht auf der Werkbank.

Er wird in Wasserzählern, Tankfüllern und Pflanzenbewässerern verwendet.
