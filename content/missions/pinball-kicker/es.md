## title

Impulsor de pinball

## summary

Un botón y un transistor disparan un solenoide de 5 V, como el impulsor de una máquina de pinball. Un diodo protege el transistor.

## complete

El solenoide es una bobina con un émbolo de metal. La corriente por la bobina tira del émbolo con un clic. Cuando sueltas, la bobina da un pico de voltaje. El diodo le da a ese pico un camino alrededor de la bobina, así que el transistor no sufre daño.

## step:add-solenoid

Añade un **solenoide**. Uno de **5 V** encaja con esta pila. Una pata va junto al cable rojo. La otra va junto al colector (C) del transistor. Pulsa **Ejecutar**, selecciona el botón y usa **Mantener pulsado**: el solenoide tira hacia dentro.

## step:add-flyback

Añade un **diodo** en paralelo con el solenoide, con su raya hacia el cable rojo. Recoge el pico cuando el solenoide se suelta.

## hint:needs-solenoid

Arrastra un **solenoide** desde el cajón **Piezas**.

## hint:solenoid-not-to-plus

Una pata del solenoide debe compartir columna con el cable rojo.

## hint:solenoid-not-on-collector

La otra pata del solenoide debe compartir columna con el colector (C) del transistor.

## hint:solenoid-current

El solenoide aún no recibe la corriente correcta.

## hint:solenoid-off

El solenoide está quieto. Selecciona el botón y usa **Mantener pulsado**.

## hint:diode-not-on-coil

El extremo liso del diodo debe unirse a la pata del solenoide junto al transistor.

## hint:diode-not-to-plus

El extremo con raya del diodo debe llegar al cable rojo.

## deeper:plunger-force

La fuerza de un solenoide crece con la corriente y con el número de vueltas de cable. Un solenoide de 5 V como este toma unos 200 mA. Uno de 12 V tiene más vueltas de cable más fino, así que tira más fuerte con una alimentación mayor.
