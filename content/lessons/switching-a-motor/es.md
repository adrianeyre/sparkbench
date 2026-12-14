## title

Mover un motor

## summary

Un transistor conmuta un motor, y un diodo atrapa el golpe cuando se para.

## overview

Un motor necesita mucha más corriente que un LED. Un interruptor pequeño o un pin de un microcontrolador no pueden con ella. Así que un **transistor** hace el trabajo pesado. Una corriente diminuta en su base deja pasar una corriente grande por el motor.

Un motor también es una bobina de cable. Cuando cortas la corriente, la bobina empuja hacia atrás. Crea un pico breve y alto de tensión. Es el **golpe**. Puede estropear el transistor.

Un **diodo de rueda libre** lo arregla. Va en paralelo con el motor, al revés. Normalmente no hace nada. Cuando llega el golpe, da a la corriente un camino seguro alrededor de la bobina.

## components

- **Pack de pilas**: 4 pilas AA, unos 6 V.
- **Interruptor**: hace de pulsador o de pin de microcontrolador. Empieza apagado.
- **Resistencia de base**: 2,2 kΩ. Limita la corriente de base.
- **Transistor Darlington**: un TIP120. Conmuta el motor.
- **Motor de CC**: la carga.
- **Diodo rectificador**: el diodo de rueda libre, en paralelo con el motor.

## circuit

Pulsa **Ejecutar**. El motor está quieto.

Selecciona el interruptor y marca **Interruptor encendido**. El motor arranca. Tarda un momento, porque tiene peso que mover.

Apaga otra vez. El motor sigue girando hasta pararse. El diodo se lleva el golpe, así que el transistor está a salvo.

## maths

La resistencia de base fija la corriente de base. El Darlington necesita unos 1,4 V:

$$ I_B = (V − 1.4) / R_B $$

Eso es unos {{ (battery.voltage - 1.4) / base-resistor.resistance : A }}. El transistor lo convierte en una corriente de motor mucho mayor.

Un motor que gira genera su propia tensión, la **tensión inversa**. Empuja contra la pila. Por eso un motor en marcha consume menos corriente que uno bloqueado. Ahora mismo el motor consume {{ I(motor) }}, y su potencia es {{ P(motor) }}.

## deeper:speed

Para cambiar la velocidad de un motor, enciéndelo y apágalo muy rápido. Esto es la **PWM**. Si está encendido la mitad del tiempo, el motor recibe más o menos la mitad de la potencia. El diodo importa aún más aquí, porque el golpe ocurre en cada ciclo.
