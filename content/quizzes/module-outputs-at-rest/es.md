## title

Salidas de módulos en reposo

## summary

Cada módulo no detecta nada raro. Predice la tensión en su pin OUT, o la corriente que deja pasar por un LED.

## question:flame-at-rest

Un módulo sensor de llama tiene una alimentación de 5 V y no ve ninguna llama. ¿Qué tensión hay en su pin OUT?

## explain:flame-at-rest

Un sensor de llama solo baja OUT cuando ve una llama. En reposo, una resistencia interna mantiene OUT arriba, en la alimentación: 5 V.

## question:line-sensor-over-white

Un sensor seguidor de línea tiene una alimentación de 5 V y está a 10 cm sobre papel liso. ¿Qué tensión hay en su pin OUT?

## explain:line-sensor-over-white

El sensor solo baja OUT cuando está muy cerca de una superficie. A 10 cm, una resistencia interna mantiene OUT arriba, en la alimentación: 5 V.

## question:knock-at-rest

Un módulo sensor de golpes tiene una alimentación de 5 V y nadie golpea. ¿Qué tensión hay en su pin OUT?

## explain:knock-at-rest

Un sensor de golpes baja OUT cuando siente un golpe. En reposo, una resistencia mantiene OUT arriba, en la alimentación: 5 V.

## question:reed-module-no-magnet

Un módulo de interruptor reed tiene una alimentación de 3,3 V y no hay ningún imán cerca. ¿Qué tensión hay en su pin OUT?

## explain:reed-module-no-magnet

Un imán baja OUT al cerrar el interruptor reed. Sin imán, una resistencia mantiene OUT arriba, en la alimentación: 3,3 V.

## question:heat-switch-cool

Un módulo interruptor de calor mantiene OUT en bajo en una habitación fría. Una resistencia de 330 Ω y un LED rojo van desde la alimentación de 5 V hasta OUT. El LED cae unos 1,8 V. ¿Qué corriente circula?

## explain:heat-switch-cool

En una habitación fría, el interruptor del módulo une OUT con masa, así que la corriente tiene camino de vuelta. La resistencia tiene 5 − 1,8 = 3,2 V en sus extremos. 3,2 V ÷ 330 Ω son unos 9,7 mA.

## question:gas-in-clean-air

Un módulo sensor de gas mantiene OUT en bajo con aire limpio. Una resistencia de 470 Ω y un LED rojo van desde la alimentación de 9 V hasta OUT. El LED cae unos 1,8 V. ¿Qué corriente circula?

## explain:gas-in-clean-air

Con aire limpio, el interruptor del módulo une OUT con masa. La resistencia tiene 9 − 1,8 = 7,2 V en sus extremos. 7,2 V ÷ 470 Ω son unos 15 mA.

## question:water-module-dry

Un módulo sensor de agua mantiene OUT en bajo mientras sus pads están secos. Una resistencia de 1 kΩ y un LED rojo van desde la alimentación de 5 V hasta OUT. El LED cae unos 1,8 V. ¿Qué corriente circula?

## explain:water-module-dry

Mientras los pads están secos, el interruptor del módulo une OUT con masa. La resistencia tiene 5 − 1,8 = 3,2 V en sus extremos. 3,2 V ÷ 1000 Ω son 3,2 mA.

## question:voltage-module-on-nine

Un módulo sensor de tensión mide una pila de 9 V. Divide la tensión entre 5. ¿Qué tensión hay en su pin S?

## explain:voltage-module-on-nine

Las dos resistencias del módulo se reparten la tensión de la pila en una proporción de 4 a 1. El pin S recibe una quinta parte de 9 V: 1,8 V.
