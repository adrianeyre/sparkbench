<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **BMP280** mede a pressão do ar e a temperatura. A pressão do ar é o peso do ar acima de você: cerca de 1013 hPa ao nível do mar, e menos quanto mais alto você vai. Assim, uma placa que conhece a pressão consegue calcular sua altura, aproximadamente 1 m a cada 0,12 hPa. A pressão também cai antes do mau tempo, e por isso os barômetros preveem chuva.

Fica numa pequena placa roxa com seis pinos: VCC, GND, SCL, SDA, CSB e SDO. Não há regulador, então funciona só com 3,3 V: 5 V em VCC o danifica. Com CSB deixado em paz, ele fala I2C, no endereço 0x76, ou 0x77 se você ligar SDO em nível alto. Puxe CSB para baixo e ele muda para SPI até você desligá-lo: SCL vira o clock, SDA a entrada de dados e SDO a saída de dados.

O chip guarda seus próprios números de calibração. Uma biblioteca os lê uma vez e os usa para transformar cada leitura bruta em graus e pascals.
