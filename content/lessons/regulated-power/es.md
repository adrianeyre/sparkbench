## title

Energía regulada

## summary

Un regulador 7805 convierte una fuente irregular en 5 V estables.

## overview

Una pila no da una tensión estable. Va bajando poco a poco mientras se agota. Una fuente enchufada también puede oscilar. Muchos circuitos necesitan la misma tensión todo el tiempo.

Un **regulador de tensión** lo arregla. El 7805 recibe una tensión más alta y da 5 V estables, siempre que la entrada se mantenga un poco por encima de 5 V.

Hay un precio. El regulador solo frena la tensión sobrante. Convierte ese sobrante en calor. Esto se llama **potencia desperdiciada**. Cuanto mayor es la diferencia entre la entrada y la salida, más calor.

El regulador también necesita una **caída mínima** (dropout). La entrada debe ser algo más alta que la salida, o la salida también baja.

## components

- **Fuente de CC**: 9 V al principio. Puedes cambiarla.
- **Condensador**: 100 µF en la entrada. Suaviza los cambios bruscos.
- **Regulador 7805**: tres pines. La entrada, la masa y una salida estable de 5 V.
- **Condensador pequeño**: 100 nF en la salida. Mantiene la salida tranquila.
- **Resistencia**: 330 Ω, para proteger el LED.
- **LED**: verde. Es la carga.

## circuit

Pulsa **Ejecutar**. El LED verde se enciende con 5 V estables.

Selecciona la fuente y cambia su **Tensión**. Con 12 V el LED se ve exactamente igual. El regulador lo aguanta.

Ahora bájala a 5 V. El LED se atenúa. La entrada es demasiado baja para que el regulador mantenga 5 V. Esa es la caída mínima.

## maths

El LED tiene unos 2 V entre sus extremos. El resto cae en la resistencia:

$$ I = (5 − 2) / 330 ≈ 9 mA $$

Ahora mismo circulan {{ I(led-resistor) }}. El regulador se deshace de la tensión sobrante. Desperdicia:

$$ P = (Vin − 5) × I $$

Con {{ supply.voltage }} de entrada, son unos {{ (supply.voltage - 5) * I(led-resistor) : W }}. Solo {{ 5 * I(led-resistor) : W }} llegan a la carga.

## deeper:dropout

Un 7805 necesita unos 2 V más en la entrada de los que da en la salida. Así que un 7805 necesita al menos 7 V de entrada. Un regulador de **baja caída** (low-dropout) solo necesita unas décimas de voltio más. Por eso se usan con pilas: siguen funcionando mientras la pila se agota y desperdician menos.
