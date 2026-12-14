<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **MAX232** é um chip que permite a uma placa conversar com uma antiga porta serial RS-232. A linha serial de uma placa é 0 V e 5 V. Uma linha RS-232 vai de cerca de −8 V a +8 V, e é invertida: em repouso fica em −8 V.

O chip cria essas tensões altas a partir de 5 V. Ele usa quatro capacitores de 1 µF como bomba de carga. Ponha-os em C1+ e C1−, C2+ e C2−, V+ e V−.

T1IN recebe o TX da placa, e T1OUT o envia como RS-232. R1IN recebe uma linha RS-232, e R1OUT a entrega ao RX da placa.

Dois chips MAX232, um de frente para o outro, permitem que duas placas conversem por um cabo longo.
