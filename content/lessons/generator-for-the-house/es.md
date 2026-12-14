## title

Un generador para la casa

## summary

En un apagón largo, un generador puede hacer funcionar la casa. Un conmutador lo hace seguro.

## overview

Un **generador** tiene un motor que hace girar una bobina dentro de un imán, y produce corriente alterna de red.

Nunca debes enchufar un generador sin más a la instalación de la casa. Si volviera la red, los dos lucharían. Peor aún, el generador podría dar tensión a los cables de la calle, donde puede haber gente trabajando para arreglarlos.

Por eso la casa tiene un **conmutador**. En una posición conecta la casa a la red. En la otra, al generador. Nunca puede conectar los dos.

## components

- **Red eléctrica**: apagada. Hay un apagón.
- **Generador**: en marcha.
- **Conmutador de transferencia**: en la posición **Red**.
- **Lámpara**: las luces de la casa.

## circuit

Pulsa **Ejecutar**. La red está apagada, así que la casa está a oscuras.

Selecciona el conmutador y pon su **Posición** en **Generador**. La lámpara se enciende con el generador.

Cuando vuelva la red, pon el conmutador otra vez en **Red**. La posición del medio, **Apagado**, no conecta la casa a ninguno.

## maths

La lámpara usa {{ lamp.wattage : W }}. Un generador debe dar al menos la potencia total de todo lo que funciona a la vez en la casa:

$$ P_total = P_lamp + P_fridge + P_kettle $$

Un generador pequeño de 2 kW puede con las luces y una nevera, pero no con una ducha eléctrica.

## deeper:break-before-make

Un conmutador «abre antes de cerrar»: abre un lado antes de cerrar el otro, así que la red y el generador nunca se juntan, ni un instante. Conmuta la fase y el neutro. Un conmutador automático hace lo mismo solo: arranca el generador cuando falla la red y vuelve cuando regresa.
