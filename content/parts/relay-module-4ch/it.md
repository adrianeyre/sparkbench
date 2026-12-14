<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **modulo relè a 4 canali** ha quattro relè, ognuno con il suo ingresso. Permette a una scheda di comandare lampade, pompe e altri carichi.

Collega VCC a 5 V, GND a GND e da IN1 a IN4 ai pin della scheda. Gli ingressi sono attivi bassi: metti un pin a LOW e il suo relè scatta. Si accende anche il suo LED rosso.

Ogni relè ha tre morsetti a vite. COM è collegato a NC quando il relè è spento, e a NO quando è acceso.

Gli ingressi passano attraverso degli optoisolatori. Il ponticello JD-VCC collega l'alimentazione dei relè a VCC. Toglilo e alimenta JD-VCC con i suoi 5 V separati per tenere i relè separati dalla scheda.
