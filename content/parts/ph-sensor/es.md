<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **sonda de pH con placa** mide lo ácida o alcalina que es el agua. La sonda es un electrodo de vidrio en un cable que va a un conector BNC; la placa convierte su diminuta tensión en una que una placa puede leer en PO: unos 2,5 V a pH 7 (neutro), 0,18 V más por cada unidad de pH más ácida y 0,18 V menos por cada unidad más alcalina, con una alimentación de 5 V.

Sus seis pines de la tira son TO, DO, PO, G, G y V+. Conecta V+ a 5 V, una G a tierra y PO a un pin analógico; calcula el pH como 7 + (2,5 − voltios) ÷ 0,18. TO da una tensión de un termistor que sube cuando el agua se calienta, y DO pasa a alto en cuanto el pH llega al límite que fijas con el trimmer de la placa (el ajuste **Límite de pH**).

Ajusta el **pH** (0–14) y la **Temperatura** del agua durante una ejecución. Las sondas reales hay que calibrarlas en soluciones tampón; aquí la curva es exacta.
