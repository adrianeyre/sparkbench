<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **barra de sensores de línea de 5 canales** es una placa con cinco sensores reflectantes en fila a lo largo de su borde delantero, todos mirando hacia abajo. Cada uno proyecta luz infrarroja al suelo y mide cuánta vuelve, así que un robot puede saber dónde hay una línea oscura bajo él: a la izquierda, en el centro o a la derecha.

Cada canal tiene dos salidas. Su salida analógica (A1 a A5) es una tensión que sube sobre una superficie oscura y baja sobre una clara. Su salida digital (D1 a D5) viene de un comparador: pasa a alto sobre una línea oscura y a bajo sobre un suelo claro, y el pequeño LED del canal se enciende mientras ve una superficie clara. El potenciómetro ajustable azul fija la sensibilidad: súbelo y más superficies cuentan como oscuras. Aliméntala con 3,3 V o 5 V; las salidas llegan hasta la alimentación.

Se usa en robots seguidores de línea: lee las cinco salidas digitales para dirigirte hacia la línea, o las analógicas para encontrar su centro con más exactitud.
