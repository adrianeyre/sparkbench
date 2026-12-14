## title

Ler um sensor de clima

## summary

Um DHT11 ou DHT22 mede temperatura e umidade e as envia para uma placa por um único fio.

## complete

Seu sensor de clima funciona. O DHT envia à placa uma breve rajada de pulsos pelo fio DATA, que contém a temperatura e a umidade. A placa as imprime a cada dois segundos. Quando a temperatura passa de 28 °C, o programa acende o LED. Um DHT22 é mais preciso que um DHT11.

## step:add-sensor

Adicione um sensor **DHT22**. Um **DHT11** faz o mesmo trabalho. O VCC vai para o pino **5V** da placa e o GND junto ao fio preto. O DATA vai para o pino **D2** da placa.

## step:warm-the-air

Pressione **Executar** e abra o **Monitor Serial**. A placa imprime a temperatura e a umidade. Selecione o sensor e aumente a **Temperatura** para 30 °C. O LED acende.

## tip:warm-the-air

Pressione **Executar**, depois selecione o sensor e aumente a **Temperatura**.

## hint:needs-sensor

Arraste um **DHT22** ou **DHT11** da gaveta **Peças**.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o fio que os liga.

## hint:vcc-not-to-5v

O VCC do sensor precisa estar na mesma coluna que o pino **5V** da placa.

## hint:gnd-not-to-minus

O GND do sensor precisa estar na mesma coluna que o fio preto.

## hint:data-not-on-d2

O DATA do sensor precisa estar na mesma coluna que o pino **D2** da placa.

## hint:no-reading

A placa não imprimiu nenhuma leitura. Pressione **Executar**, espere alguns segundos e confira os três fios.

## hint:led-lit

A corrente do LED ainda não está certa.

## hint:air-still-cool

O LED está apagado. Selecione o sensor e aumente a **Temperatura** acima de 28 °C enquanto o circuito funciona.

## deeper:dht11-or-dht22

O DHT11 dá graus inteiros, de 0 a 50 °C, e umidade de 20 a 90 %. O DHT22 dá décimos de grau, de −40 a 80 °C, e umidade de 0 a 100 %. Ambos precisam de dois segundos entre as leituras. Os programas deles usam a mesma biblioteca, mas você diz a ela qual dos dois você tem.
