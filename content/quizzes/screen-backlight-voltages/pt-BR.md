## title

Luzes de fundo e seus resistores

## summary

O pino da luz de fundo de uma tela é uma carga com seu próprio resistor dentro. Coloque um resistor na frente dele e calcule a tensão no pino.

## question:nokia-backlight-pin

Um Nokia 5110 funciona com 3,3 V. Um resistor de 100 Ω vai de 3,3 V até o pino da luz de fundo. A luz de fundo tem 330 Ω por dentro. Qual é a tensão no pino da luz de fundo?

## explain:nokia-backlight-pin

Os dois resistores formam um divisor: 100 Ω em cima de 330 Ω. O pino recebe 330 ÷ 430 de 3,3 V, que dá cerca de 2,5 V.

## question:st7735-backlight-pin

Um TFT de 1,8" está em 5 V. Um resistor de 300 Ω vai de 5 V até o pino LED. A luz de fundo puxa corrente como 150 Ω. Qual é a tensão no pino LED?

## explain:st7735-backlight-pin

É um divisor: 300 Ω em cima de 150 Ω. O pino recebe 150 ÷ 450 de 5 V, que dá cerca de 1,7 V. A luz de fundo ficaria fraca.

## question:ili9341-backlight-pin

Um TFT de 2,4" está em 5 V. Um resistor de 100 Ω vai de 5 V até o pino LED. A luz de fundo grande puxa corrente como 68 Ω. Qual é a tensão no pino LED?

## explain:ili9341-backlight-pin

É um divisor: 100 Ω em cima de 68 Ω. O pino recebe 68 ÷ 168 de 5 V, que dá cerca de 2,0 V. A tela grande puxa mais corrente que a pequena, então o mesmo resistor derruba mais tensão.

## question:lcd1602-backlight-current

A luz de fundo de um LCD 16×2 tem um resistor de 100 Ω por dentro, depois um LED branco que derruba cerca de 3 V. Um resistor de 220 Ω vai de 5 V até o pino A, e K vai a 0 V. Aproximadamente que corrente flui?

## explain:lcd1602-backlight-current

Os resistores somam 320 Ω. O LED fica com cerca de 3 V, então sobram 2 V sobre eles. 2 ÷ 320 dá cerca de 6 mA. A resposta real é um pouco diferente porque a queda de tensão de um LED muda com a corrente.

## question:lcd2004-supply-current

Um LCD 20×4 com backpack puxa corrente como um resistor de 200 Ω. Um resistor de 100 Ω fica entre 5 V e o VCC dele. Que corrente flui?

## explain:lcd2004-supply-current

Os dois resistores estão em série: 300 Ω no total. 5 V ÷ 300 Ω dá cerca de 17 mA. A luz de fundo é a maior parte disso.
