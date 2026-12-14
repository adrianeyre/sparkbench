<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **ADXL345** é um acelerômetro de três eixos. Ele sente para que lado a gravidade puxa, então uma placa consegue saber o quanto está inclinada, e ele pode perceber sozinho uma batida forte ou duas batidas seguidas e acionar um pino de interrupção.

Fica numa placa pequena com um conector de oito pinos: GND, VCC, CS, INT1, INT2, SDO, SDA e SCL. Com CS em nível alto (o módulo o puxa para cima), ele fala I2C: SDO em nível baixo ou aberto responde no endereço 0x53, SDO em nível alto no 0x1D. Puxe CS para baixo e ele passa a falar SPI, com SDA como entrada de dados, SDO como saída de dados e SCL como clock.

Sua faixa é de ±2 g, ±4 g, ±8 g ou ±16 g, e no modo de resolução total cada passo é de cerca de 4 mg. Serve para alarmes de inclinação, controles por batida, níveis de bolha e detectores de queda.
