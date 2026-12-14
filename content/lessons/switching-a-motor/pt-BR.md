## title

Acionar um motor

## summary

Um transistor liga e desliga um motor, e um diodo segura o coice quando ele para.

## overview

Um motor precisa de muito mais corrente do que um LED. Uma chave pequena ou um pino de microcontrolador não aguenta carregá-la. Por isso, um **transistor** faz o trabalho pesado. Uma corrente pequena na base dele deixa uma corrente grande passar pelo motor.

Um motor também é uma bobina de fio. Quando você corta a corrente, a bobina empurra de volta. Ela cria um pico de tensão curto e alto. Esse é o **coice**. Ele pode estragar o transistor.

Um **diodo de roda livre** resolve isso. Ele fica nos terminais do motor, ao contrário. Normalmente não faz nada. Quando o coice chega, ele dá à corrente um caminho seguro em volta da bobina.

## components

- **Conjunto de pilhas**: 4 pilhas AA, cerca de 6 V.
- **Chave**: faz o papel de um botão ou de um pino de microcontrolador. Começa desligada.
- **Resistor de base**: 2,2 kΩ. Limita a corrente de base.
- **Transistor Darlington**: um TIP120. Liga e desliga o motor.
- **Motor CC**: a carga.
- **Diodo retificador**: o diodo de roda livre, nos terminais do motor.

## circuit

Pressione **Executar**. O motor está parado.

Selecione a chave e marque **Chave ligada**. O motor começa a girar. Leva um momento, porque ele tem peso para mover.

Desligue de novo. O motor vai parando aos poucos. O diodo segura o coice, então o transistor fica seguro.

## maths

O resistor de base define a corrente de base. O Darlington precisa de cerca de 1,4 V:

$$ I_B = (V − 1.4) / R_B $$

Isso dá cerca de {{ (battery.voltage - 1.4) / base-resistor.resistance : A }}. O transistor transforma isso numa corrente de motor bem maior.

Um motor girando produz a própria tensão, a **tensão contraeletromotriz**. Ela empurra contra a bateria. Por isso um motor em movimento puxa menos corrente do que um travado. Agora o motor puxa {{ I(motor) }}, e a potência dele é {{ P(motor) }}.

## deeper:speed

Para mudar a velocidade de um motor, ligue e desligue-o bem rápido. Isso é **PWM**. Se ele fica ligado metade do tempo, o motor recebe cerca de metade da potência. O diodo importa ainda mais aqui, porque o coice acontece a cada ciclo.
