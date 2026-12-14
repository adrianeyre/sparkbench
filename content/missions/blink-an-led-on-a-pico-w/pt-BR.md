## title

Piscar um LED em uma Pico W

## summary

Uma placa estilo Pico W tem Wi-Fi, e o próprio LED pequeno dela fica ligado ao chip Wi-Fi. Ligue um segundo LED ao pino GP15 e veja os dois se revezarem.

## complete

Os dois LEDs se revezam. O Programa na Pico W liga o próprio LED e o pino GP15 de forma oposta a cada meio segundo. O LED próprio não tem número de pino: ele fica no chip Wi-Fi, então o MicroPython o chama de Pin("LED"). Seu LED precisa de um resistor, porque um pino não consegue limitar a própria corrente.

## step:add-led

A **placa estilo Pico W** está na **Bancada** com o Programa carregado. Selecione-a e leia o Programa. Adicione um **resistor** do pino **GP15** até a perna longa (o ânodo) de um **LED**. Coloque a perna curta do LED na coluna do pino **GND** da placa. Pressione **Dica** para ver onde vão.

## step:run

Pressione **Executar**. Veja seu LED e o pequeno da placa. Eles se revezam.

## tip:run

Pressione **Executar** e veja os dois LEDs se revezarem.

## hint:needs-led

Arraste um **LED** da gaveta **Peças**.

## hint:needs-resistor

Arraste um **resistor** da gaveta **Peças**.

## hint:led-not-wired

O resistor e o LED precisam formar um só caminho do pino **GP15** da placa até o pino **GND** dela. A perna longa do LED (o ânodo) deve ficar voltada para o resistor.

## hint:led-dark

Pressione **Executar** e espere um segundo. O LED acende enquanto a placa mantém GP15 em nível alto.

## deeper:why-resistor

Um pino da placa dá 3,3 V. Um LED vermelho consome cerca de 2 V, então o resistor fica com o resto:

$$ I = (3.3 V - 2 V) / 220 Ω ≈ 6 mA $$

Isso é brilhante o bastante e seguro. Um pino não consegue dar muito mais que 12 mA, então o resistor também protege a placa.
