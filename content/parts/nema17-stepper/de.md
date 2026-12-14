<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **Schrittmotor NEMA 17** ist ein kräftiger bipolarer Schrittmotor, wie er die Achsen von 3D-Druckern bewegt. Er macht 200 Schritte pro Umdrehung, je 1,8°, und hält seine Position im Stand fest.

Er hat zwei Spulen, A und B, mit je zwei Drähten. Ein Treiber wie der A4988 schickt Strom durch jede Spule erst in die eine, dann in die andere Richtung. Vertauschst du die Enden einer Spule, dreht er sich andersherum; vertauschst du Drähte verschiedener Spulen, zittert er.

Er wird überall eingesetzt, wo sich etwas um eine genaue Strecke bewegen muss: Drucker, Plotter, Kameraschlitten und Roboterarme.
