<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **fototransistor IR** es un transistor que se activa con luz en lugar de con un cable de base. La luz infrarroja que cae sobre él deja pasar corriente de su colector a su emisor: cuanta más luz, más corriente, hasta que está totalmente activado. Su lente oscura bloquea la mayor parte de la luz normal, así que sobre todo ve infrarrojos.

Parece un LED de 5 mm con dos patillas. La patilla más corta, del lado con la parte plana, es el colector (C); la más larga es el emisor (E). Pon una resistencia de la alimentación al colector y el emisor a tierra: la tensión del colector baja entonces cuando aumenta la luz. Léela con un pin analógico o deja que conmute un pin digital.

Se usa para detectar el haz de un LED IR: en barreras de luz, contadores, receptores de mando a distancia y sensores de línea.
