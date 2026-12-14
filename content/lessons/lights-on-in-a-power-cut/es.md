## title

Luz en un apagón

## summary

Una batería de respaldo se carga con la red. Cuando la red se va, su batería mantiene las luces encendidas.

## overview

En un **apagón**, la red se va. Lámparas, neveras y routers se paran.

Una **batería de respaldo** lo arregla. Mientras hay red, carga una batería grande. La batería alimenta un **inversor**, que produce corriente alterna de red para las lámparas.

Cuando la red se va, nada cambia para las lámparas. Funcionaban con la batería todo el tiempo. La batería simplemente deja de cargarse.

## components

- **Red eléctrica**: 230 V de corriente alterna.
- **Unidad de batería de respaldo**: una batería de 24 V con cargador. Su luz verde está encendida mientras carga.
- **Inversor**: convierte la continua de la batería en corriente alterna de red.
- **Lámpara**: 60 W.

## circuit

Pulsa **Ejecutar**. La lámpara está encendida, y la luz verde de carga también.

Selecciona la red eléctrica y desmarca **Interruptor encendido**, como en un apagón. La luz de carga se apaga, pero la lámpara sigue encendida.

## maths

La lámpara usa {{ lamp.wattage : W }}. El inversor rinde un 90 % y usa 10 W él mismo, así que la batería da:

$$ P_battery = (P_lamp + 10) / 0.9 = {{ (lamp.wattage + 10) / 0.9 : W }} $$

Una batería de 24 V de 100 Ah guarda 2,4 kWh, así que podría hacer funcionar esta lámpara muchas horas.

## deeper:ups

El SAI (sistema de alimentación ininterrumpida) de un ordenador funciona así. Un SAI «online» alimenta siempre su carga desde el inversor, así que no hay ningún corte cuando falla la red. Un SAI «standby», más barato, alimenta la carga desde la red y pasa a su inversor en unos milisegundos cuando falla la red.
