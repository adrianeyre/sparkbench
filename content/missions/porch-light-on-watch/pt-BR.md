## title

Uma luz de varanda que vigia

## summary

Ligue um sensor de presença a uma lâmpada, para que ela acenda quando alguém se mexer.

## complete

O sensor de presença acendeu a lâmpada enquanto via movimento, depois a manteve acesa pelo tempo de retenção e a soltou. Nunca trabalhe com a rede elétrica de verdade: isto é uma simulação.

## step:wire-the-pir

Adicione um **Sensor de presença**. Ligue o L da alimentação ao **L** dele, e o **Lout** dele ao L da lâmpada.

## step:someone-moves

Pressione **Executar**. Selecione o sensor de presença e ligue o **Movimento** dele. A lâmpada acende.

## step:they-leave

Desligue o movimento. A lâmpada continua acesa pelo tempo de retenção de 2 segundos e depois apaga.

## tip:wire-the-pir

O sensor de presença vai no fio fase, como um interruptor de parede.

## tip:someone-moves

Pressione Executar primeiro. Depois ligue o movimento do sensor de presença.

## tip:they-leave

Desligue o movimento e deixe o circuito funcionando por alguns segundos.

## hint:pir-live

Ligue o L da alimentação ao L do sensor de presença.

## hint:pir-lamp

Ligue o Lout do sensor de presença ao L da lâmpada.

## hint:lamp-dark

A lâmpada não está acesa. O circuito está funcionando e o movimento está ligado?

## hint:lamp-still-lit

A lâmpada ainda está acesa. Desligue o movimento e continue executando.

## deeper:hold-time

Um sensor PIR enxerga mudanças de calor quando alguém se mexe. Uma pessoa parada pode sumir da vista dele, então o interruptor mantém a luz acesa por um tempo depois do último movimento. Os de verdade deixam você ajustar esse tempo.
