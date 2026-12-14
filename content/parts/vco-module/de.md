<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **VCO-Modul** ist ein spannungsgesteuerter Oszillator: eine Schaltung, die einen Ton macht, dessen Tonhöhe von einer Spannung bestimmt wird. Bei 0 V an seinem Pin CV (Steuerspannung) spielt er ein tiefes C. Jedes zusätzliche Volt macht den Ton eine Oktave höher.

Es hat drei Pins: VCC und GND für die Versorgung und CV für die Steuerspannung. CV wird im Modul auf low gehalten, mit nichts angeschlossen spielt es also seinen tiefsten Ton.

VCOs sind das Herz vieler Synthesizer. Speise CV von einem Potentiometer, einem Lichtsensor oder einem Schrittsequenzer, um die Tonhöhe einzustellen.
