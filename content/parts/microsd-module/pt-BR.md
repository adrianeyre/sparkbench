<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **módulo de cartão microSD** segura um cartão microSD para que uma placa possa salvar arquivos nele, como um registro de leituras a cada poucos segundos. A placa fala com o cartão por SPI: SCK, MOSI, MISO e CS. Os arquivos que você grava aparecem no painel **SD card** enquanto a Execução continua, onde você pode lê-los ou baixá-los.

Fica numa pequena placa azul com um conector de seis pinos: GND, VCC, MISO, MOSI, SCK e CS. Um cartão precisa de 3,3 V, então a placa tem um regulador e um conversor de nível. Dê 5 V a VCC: com 3,3 V o regulador não dá conta e o cartão fica em silêncio. Os pinos de entrada aceitam sinais de 5 V, e MISO responde em 3,3 V, que placas de 5 V ainda leem como alto.

O cartão aqui é de mentira: tem um sistema de arquivos parecido com FAT que vive na Execução. Aperte **Redefinir** e o cartão fica vazio de novo. Tirar o cartão ou cortar a energia mantém seus arquivos. Um cartão é gravado em blocos de 512 bytes, então o texto chega a ele quando o arquivo é descarregado (flush) ou fechado.
