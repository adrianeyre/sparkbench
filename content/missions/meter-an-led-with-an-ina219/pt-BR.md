## title

Meça um LED com um INA219

## summary

Um INA219 fica no caminho da alimentação e informa a tensão, a corrente e a potência a uma placa. Meça um LED com ele.

## complete

Seu medidor de potência funciona. Toda a corrente do LED passa por um minúsculo resistor shunt dentro do INA219. O chip mede a pequena tensão sobre ele e calcula a corrente. Ele diz à placa os volts, miliamperes e miliwatts por I2C.

## step:add-meter

Adicione um **sensor de corrente e tensão INA219**. O VCC dele vai ao pino **5V** da placa e o GND junto ao fio preto. O SDA vai ao **A4** e o SCL ao **A5**. O VIN+ vai junto ao fio vermelho e o VIN− ao resistor, para que a corrente do LED passe por ele.

## step:read-power

Pressione **Executar** e abra o **Monitor Serial**. A placa imprime os volts, os miliamperes e os miliwatts. O LED puxa cerca de 20 mA.

## tip:read-power

Pressione **Executar** e abra o **Monitor Serial**.

## hint:needs-meter

Arraste um **sensor de corrente e tensão INA219** da gaveta **Peças**.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:vcc-not-to-5v

O VCC do medidor deve dividir a coluna com o pino **5V** da placa.

## hint:gnd-not-to-minus

O GND do medidor deve dividir a coluna com o fio preto.

## hint:sda-not-on-a4

O SDA do medidor deve dividir a coluna com o pino **A4** da placa.

## hint:scl-not-on-a5

O SCL do medidor deve dividir a coluna com o pino **A5** da placa.

## hint:vinp-not-to-plus

O VIN+ do medidor deve dividir a coluna com o fio vermelho.

## hint:vinm-not-to-load

O VIN− do medidor deve dividir a coluna com o resistor de 330 Ω.

## hint:no-reading

A placa não imprimiu nenhuma leitura. Pressione **Executar** e confira os fios do medidor.

## hint:led-lit

A corrente do LED ainda não está certa.

## hint:led-not-fed

Nenhuma corrente chega ao LED. O medidor deve ficar entre o fio vermelho e o resistor.

## deeper:shunt-resistor

O INA219 tem um resistor shunt de 0,1 Ω. 20 mA por 0,1 Ω derrubam só 2 mV. O amplificador do chip é sensível o bastante para ler isso, e envia a resposta como um número por I2C. Como o medidor fica no caminho da alimentação, ele precisa suportar toda a corrente da carga.
