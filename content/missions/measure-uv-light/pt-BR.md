## title

Medir a luz UV

## summary

Um VEML6070 mede a luz ultravioleta, a que queima a pele. Uma placa a lê por I2C.

## complete

Seu medidor de UV funciona. O VEML6070 envia um número para a placa por I2C. Quanto maior o índice UV, maior o número. O módulo não tem resistores de pull-up próprios, então dois resistores de 4,7 kΩ mantêm SDA e SCL em nível alto.

## step:add-uv

Adicione um **Sensor UV (VEML6070)**. O VIN vai para o pino **5V** da placa e o GND junto ao fio preto. O SDA vai para **A4** e o SCL para **A5**, junto dos dois resistores de 4,7 kΩ.

## step:read-uv

Pressione **Executar** e abra o **Monitor Serial**. A placa imprime o nível de luz UV. Depois selecione o sensor e aumente o **Índice UV** para 11. O nível sobe.

## tip:read-uv

Pressione **Executar**, depois selecione o sensor e aumente o **Índice UV**.

## hint:needs-uv

Arraste um **Sensor UV (VEML6070)** da gaveta **Peças**.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o fio que os liga.

## hint:vin-not-to-5v

O VIN do sensor precisa estar na mesma coluna que o pino **5V** da placa.

## hint:gnd-not-to-minus

O GND do sensor precisa estar na mesma coluna que o fio preto.

## hint:sda-not-on-a4

O SDA do sensor precisa estar na mesma coluna que o pino **A4** da placa.

## hint:scl-not-on-a5

O SCL do sensor precisa estar na mesma coluna que o pino **A5** da placa.

## hint:no-reading

A placa não imprimiu nenhuma leitura de UV. Pressione **Executar** e confira os fios do sensor.

## hint:uv-not-raised

O nível não subiu. Selecione o sensor e aumente o **Índice UV** para 11 enquanto o circuito funciona.

## deeper:uv-index

O índice UV vai de 0 a 11 ou mais. Até 2 é baixo. De 3 a 5 é moderado: use protetor solar. De 8 a 10 é muito alto. O sensor só enxerga luz UV, então uma janela que bloqueia UV esconde o sol dele.
