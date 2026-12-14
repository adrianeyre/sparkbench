<!-- Mission 109. Words only: the circuit and checks are in pico-weather-screen.json. -->

## title

Uma tela de clima com Pico em Python

## summary

Monte uma pequena tela de clima: um Programa em Python na placa estilo Pico lê um DHT22 e desenha a leitura numa tela OLED.

## complete

Sua tela de clima funciona. Um sensor, uma tela e algumas linhas de Python: é assim que o termostato de uma casa mostra como está o cômodo.

## step:add-sensor

A **placa estilo Pico** tem um Programa em **Python** carregado. Selecione a placa para ler o Programa. A cada dois segundos, ele pede ao **DHT22** a temperatura e a umidade (o quanto o ar está úmido). Depois, desenha as duas numa tela.

Primeiro adicione o **DHT22**. Ligue o **VCC** dele ao **3V3**, o **DATA** ao **GP15** e o **GND** ao **GND**.

## step:add-screen

Agora adicione a **tela OLED**. Ela se comunica por **I2C**: dois fios, **SDA** para os dados e **SCL** para o relógio. Ligue **GND** ao **GND**, **VCC** ao **3V3**, **SCL** ao **GP5** e **SDA** ao **GP4**.

## step:run-it

Aperte **Executar**. Depois de um momento, a tela mostra a temperatura e a umidade. Selecione o DHT22 e mude a **Temperatura** dele: a tela acompanha dois segundos depois.

## tip:run-it

Aperte **Executar** e olhe a tela OLED.

## hint:sensor-not-wired

O DHT22 tem três fios para ligar: **VCC** ao **3V3**, **DATA** ao **GP15** e **GND** ao **GND**. O terceiro pino dele fica vazio.

## hint:screen-not-wired

A tela precisa de quatro fios: **GND** ao **GND**, **VCC** ao **3V3**, **SCL** ao **GP5** e **SDA** ao **GP4**. Confira se SDA e SCL não estão trocados.

## hint:screen-blank

A tela ainda não mostra nenhuma leitura. Deixe rodar mais um pouco. Se ela continuar vazia, leia o erro embaixo do código: ele diz qual linha falhou.

## deeper:one-wire

O DHT22 manda a leitura inteira por um único fio DATA: 40 bits, feitos de pulsos curtos e longos. `sensor.measure()` pede uma leitura e decodifica os pulsos. O sensor precisa de uns dois segundos entre uma leitura e outra, então o Programa espera dois segundos.

## deeper:i2c

Com I2C, muitos Componentes podem dividir os mesmos dois fios. Cada um tem um endereço, e a tela responde no 0x3C. O Programa nunca diz esse endereço: `SSD1306_I2C` usa 0x3C, a não ser que você passe outro.
