## title

Toca un teclado

## summary

Un módulo de teclado tiene ocho teclas. Conecta un pulsador de + a un pin de tecla, y esa tecla toca su nota.

## complete

Pulsar un botón une el pin de su tecla con +, y el módulo toca esa nota. K1 toca C y K3 toca E. Una resistencia débil dentro de cada tecla la mantiene a 0 V hasta que pulsas. Conecta las ocho teclas y tendrás un pequeño piano.

## step:add-keyboard

Añade un **módulo de teclado**. Su pata VCC va al cable rojo y su pata GND al cable negro. Sus patas de tecla pueden ir por ahora cada una en su propia columna.

## step:add-c-key

Añade un **pulsador** desde el cable rojo hasta la pata **K1** del teclado. Pulsa **Ejecutar**, luego selecciona el botón y usa **Mantener pulsado**. El módulo toca C.

## step:add-e-key

Añade un segundo **pulsador** desde el cable rojo hasta la pata **K3**. Pulsa **Ejecutar** y mantén pulsado este botón: el módulo toca E.

## hint:needs-keyboard

Arrastra un **módulo de teclado** desde el cajón **Piezas**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:keyboard-power

La pata VCC del módulo debe compartir columna con el cable rojo.

## hint:keyboard-ground

La pata GND del módulo debe compartir columna con el cable negro.

## hint:needs-c-button

Arrastra un **pulsador** desde el cajón **Piezas**.

## hint:c-key-low

La tecla K1 sigue en bajo. Mantén el botón pulsado con **Mantener pulsado** y comprueba que une + con K1.

## hint:needs-e-button

Arrastra un segundo **pulsador** desde el cajón **Piezas**.

## hint:e-key-low

La tecla K3 sigue en bajo. Mantén pulsado el segundo botón y comprueba que une + con K3.

## deeper:eight-keys

Las ocho teclas tocan C, D, E, F, G, A, B y C agudo. Selecciona el módulo y cambia la **Octava** para tocar más agudo o más grave. Pulsa dos teclas a la vez y el módulo toca solo una nota, como hace un sintetizador sencillo.
