<!-- Mission 115. Words only: the circuit and checks are in avoid-the-wall.json. -->

## title

Desviador de obstáculos

## summary

Ligue o sensor ultrassônico do robô à placa, para que o Programa consiga pará-lo antes de bater em uma parede.

## complete

Seu robô parou antes da parede sem encostar nela. O Programa faz o sensor mandar um pulso umas cinquenta vezes por segundo. Quando o eco diz que tem algo a menos de 20 cm, o robô para e vira para o outro lado.

## step:add-echo-resistor

O fio **Echo** do sensor precisa chegar ao pino 11 da placa passando por um **resistor**. O resistor protege o pino se algo der errado. Coloque o resistor onde a dica fantasma mostra.

## step:stop-in-time

Abra a **Arena** e aperte **Executar**. O robô anda em direção à parede. Ele deve parar na zona de meta, a uns 20 cm da parede, e nunca encostar nela. Depois ele vira para o outro lado.

## tip:stop-in-time

Escolha **Arena** acima da Bancada e depois aperte **Executar**. Se você executar na Bancada, o robô fica levantado num suporte e não consegue andar. Se isso acontecer, aperte **Redefinir** e execute de novo na Arena.

## hint:needs-resistor

Pegue um resistor na gaveta de peças.

## hint:echo-not-joined

O resistor precisa ligar o fio Echo do sensor ao pino 11 da placa. Coloque ele onde a dica fantasma mostra.

## hint:missed-stop-zone

O robô não parou na zona de meta. Confira se a execução está na Arena.

## hint:hit-the-wall

O robô encostou na parede. Sem eco, o Programa não sabe a que distância a parede está. Confira se o resistor liga o fio Echo ao pino 11.

## deeper:speed-of-sound

O som anda uns 343 metros por segundo, ou 0.0343 cm por microssegundo. O pulso vai até a parede e volta, então a distância é o tempo do eco × 0.0343 ÷ 2. Isso é o mesmo que o tempo do eco ÷ 58, que é como o Programa calcula.
