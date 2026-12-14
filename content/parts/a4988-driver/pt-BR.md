<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **driver de motor de passo A4988** é uma plaquinha que aciona um motor de passo bipolar, como o NEMA 17. Cada pulso em STEP move o motor um passo, e DIR define o sentido.

MS1, MS2 e MS3 escolhem os micropassos: passo inteiro, meio, quarto, oitavo ou dezesseis avos, para um movimento mais suave. Um pequeno ajuste define o limite de corrente para proteger o motor. A lógica é alimentada em VDD, e o motor em VMOT, de 8 a 35 V. Ligar a alimentação do motor sem a da lógica é um erro.

É o driver de muitas impressoras 3D e máquinas CNC.
