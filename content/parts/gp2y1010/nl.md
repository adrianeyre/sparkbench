<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **GP2Y1010** is een goedkope optische stofsensor in een zwart doosje met een gat erdoorheen. Binnenin schijnt een infraroodled over het gat, en een lichtsensor onder een hoek vangt het licht op dat stof naar hem toe verstrooit: hoe meer stof, hoe hoger de spanning op Vo.

De led moet knipperen: maak LED laag, wacht 0,28 ms, lees Vo met analogRead, en laat LED dan weer hoog worden, ongeveer elke 10 ms. Vo is ongeveer 0,9 V in schone lucht en stijgt ongeveer 0,5 V voor elke 0,1 mg/m³ stof. Hij heeft een weerstand van 150 Ω en een condensator van 220 µF nodig op de voeding van zijn led (V-LED), en die zitten op de gewone adapterprintjes.

Hij past bij stofalarmen en het regelen van luchtreinigers.
