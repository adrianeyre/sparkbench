<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **sensor UV** mede luz ultravioleta, a parte da luz do sol que causa queimaduras. Este é uma placa pequena com o chip VEML6070, que conta a luz UV que cai em sua janelinha e dá a contagem como um número. Uma contagem maior significa um índice UV maior.

Seus pinos são VIN, GND, SCL, SDA e ACK. Fala por I2C, usando os endereços 0x38 e 0x39. Esta placa não tem resistores de pull-up, então SDA e SCL precisam de um resistor cada para a alimentação (4,7 kΩ é o usual). O tempo de integração, definido por um comando da placa, é por quanto tempo o chip conta a cada leitura: um tempo maior dá leituras maiores e mais sensíveis, mas mais lentas. ACK é uma saída de alerta que você pode deixar desligada.

É usado em estações meteorológicas e medidores UV de vestir, para avisar quando é hora de procurar uma sombra.
