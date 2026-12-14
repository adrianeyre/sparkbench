## title

Cuentas con los motores del robot

## summary

Un portapilas con cuatro pilas AA alimenta los motores de las ruedas de un robot. Calcula qué reciben los motores y su LED de estado.

## question:motor-voltage

Un portapilas con cuatro pilas de 1,5 V alimenta los dos motores de las ruedas a través de un interruptor, uno junto al otro (en paralelo). ¿Qué tensión llega al terminal L+ del motor izquierdo?

## explain:motor-voltage

Cuatro pilas en serie dan 4 × 1,5 V = 6 V. En paralelo, cada motor recibe los 6 V completos, menos un poco que se pierde dentro del portapilas.

## question:motors-in-series

Ahora los dos motores están en serie con el portapilas de 6 V: L− se une con R+. ¿Qué tensión hay en el punto entre ellos?

## explain:motors-in-series

Dos motores iguales en serie reparten la tensión por igual, como dos resistencias iguales. Cada uno toma 3 V, así que el punto entre ellos está a 3 V.

## question:red-status-led

Un LED de estado rojo (unos 2 V) y una resistencia de 470 Ω están conectados a la alimentación de 6 V. ¿Qué corriente toma el LED?

## explain:red-status-led

La resistencia toma 6 V − 2 V = 4 V. Entonces 4 V ÷ 470 Ω ≈ 8,5 mA.

## question:green-status-led

Cambia a un LED de estado verde (unos 2,1 V) y una resistencia de 330 Ω. ¿Qué corriente toma ahora?

## explain:green-status-led

La resistencia toma 6 V − 2,1 V = 3,9 V. Entonces 3,9 V ÷ 330 Ω ≈ 12 mA.
