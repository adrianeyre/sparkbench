<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **driver de servos PCA9685** cria 16 saídas PWM a partir de dois fios I2C, então um microcontrolador pode controlar muitos servos ou dimerizar muitos LEDs.

Você define sua frequência, 50 Hz para servos, e depois quando cada saída liga e desliga em cada ciclo. Os servos são alimentados pelo terminal V+ com sua própria fonte, não pelo microcontrolador.

É usado em braços de robô, robôs que andam e outros projetos com muitos servos.
