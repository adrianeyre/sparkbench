## title

Contas dos motores do robô

## summary

Um porta-pilhas com quatro pilhas AA alimenta os motores das rodas de um robô. Calcule o que os motores e o LED de status recebem.

## question:motor-voltage

Um porta-pilhas com quatro pilhas de 1,5 V alimenta os dois motores das rodas por uma chave, lado a lado (em paralelo). Que tensão chega ao terminal L+ do motor esquerdo?

## explain:motor-voltage

Quatro pilhas em série dão 4 × 1,5 V = 6 V. Lado a lado, cada motor recebe os 6 V inteiros, menos um pouco que se perde dentro do porta-pilhas.

## question:motors-in-series

Agora os dois motores estão em série com o porta-pilhas de 6 V: L− se liga a R+. Que tensão há no ponto entre eles?

## explain:motors-in-series

Dois motores iguais em série dividem a tensão por igual, como dois resistores iguais. Cada um fica com 3 V, então o ponto entre eles está em 3 V.

## question:red-status-led

Um LED de status vermelho (cerca de 2 V) e um resistor de 470 Ω ficam ligados à alimentação de 6 V. Que corrente o LED consome?

## explain:red-status-led

O resistor fica com 6 V − 2 V = 4 V. Então 4 V ÷ 470 Ω ≈ 8,5 mA.

## question:green-status-led

Troque por um LED de status verde (cerca de 2,1 V) e um resistor de 330 Ω. Que corrente ele consome agora?

## explain:green-status-led

O resistor fica com 6 V − 2,1 V = 3,9 V. Então 3,9 V ÷ 330 Ω ≈ 12 mA.
