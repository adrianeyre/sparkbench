<!-- Mission 110. Words only: the circuit and checks are in wifi-weather-node.json. -->

## title

Uma estação de clima com Wi-Fi

## summary

Mande leituras de temperatura por um Wi-Fi de mentira a partir da placa estilo NodeMCU, e veja elas chegarem no Monitor de rede.

## complete

Sua estação de clima está online. As leituras viajam por Wi-Fi até um servidor, como um sensor de casa inteligente. Nada saiu do seu navegador: a rede é de mentira.

## step:add-sensor

A **placa estilo NodeMCU** tem Wi-Fi embutido. O Programa dela entra numa rede de mentira e depois manda a temperatura para um servidor a cada dois segundos. Selecione a placa para ler o Programa.

Adicione um **DHT22**. Ligue o **VCC** dele ao **3V3**, o **DATA** ao **D2** e o **GND** ao **GND**.

## step:run-it

Aperte **Executar** e abra o **Monitor de rede**. A placa entra na rede. Depois, cada leitura aparece como um **POST** para **/weather**, com a temperatura dentro.

## tip:run-it

Aperte **Executar** e depois abra o **Monitor de rede** para ver o que a placa envia.

## step:warm-it

Agora esquente o cômodo. Selecione o **DHT22** e coloque a **Temperatura** dele em **30**. O próximo POST leva **t=30.0**.

## tip:warm-it

Selecione o DHT22 e coloque a **Temperatura** em **30** enquanto o circuito roda.

## hint:sensor-not-wired

O DHT22 precisa de três fios: **VCC** ao **3V3**, **DATA** ao **D2** e **GND** ao **GND**. Deixe o terceiro pino dele vazio.

## hint:nothing-sent

Nada chegou ao servidor ainda. Deixe rodando: entrar na rede leva um momento. Abra o **Monitor Serial** para ver o que a placa diz.

## hint:not-warmer

Coloque a **Temperatura** do DHT22 em exatamente **30** e espere o próximo POST.

## deeper:post

Um POST envia dados para um servidor. Aqui o corpo é `t=` e a temperatura, e o servidor responde com um código: 200 quer dizer que foi guardado. Uma estação de clima de verdade enviaria para um servidor na internet. O Sparkbench mantém tudo dentro do seu navegador.
