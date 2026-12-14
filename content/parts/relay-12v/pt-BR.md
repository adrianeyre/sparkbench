<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **relé** é uma chave acionada por um eletroímã. Este tem uma bobina de 12 V: quando cerca de 12 V estão sobre a bobina, ela puxa um braço de metal e a chave muda de posição.

É uma caixinha com dois pinos de bobina e três pinos de chave: COM (comum), NO (normalmente aberto) e NC (normalmente fechado). COM liga a NC quando a bobina está desligada e a NO quando está ligada. A bobina precisa de mais corrente do que um pino de chip pode dar, então acione-a por um transistor, com um diodo sobre a bobina para segurar o pico quando desligar.

Use para deixar um circuito de 12 V chavear uma carga separada e maior.
