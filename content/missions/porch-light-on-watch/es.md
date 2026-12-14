## title

Una luz de porche que vigila

## summary

Conecta un detector de movimiento a una lámpara para que se encienda cuando alguien se mueva.

## complete

El detector de movimiento encendió la lámpara mientras veía movimiento, luego la mantuvo encendida durante su tiempo de espera y la soltó. Nunca trabajes con la red eléctrica real: esto es una simulación.

## step:wire-the-pir

Añade un **Detector de movimiento**. Conecta la L de la alimentación a su **L**, y su **Lout** a la L de la lámpara.

## step:someone-moves

Pulsa **Ejecutar**. Selecciona el detector de movimiento y activa su **Movimiento**. La lámpara se enciende.

## step:they-leave

Desactiva el movimiento. La lámpara sigue encendida durante el tiempo de espera de 2 segundos y luego se apaga.

## tip:wire-the-pir

El detector de movimiento va en el cable de fase, como un interruptor de pared.

## tip:someone-moves

Pulsa Ejecutar primero. Luego activa el movimiento del detector de movimiento.

## tip:they-leave

Desactiva el movimiento y deja el circuito funcionando unos segundos.

## hint:pir-live

Conecta la L de la alimentación a la L del detector de movimiento.

## hint:pir-lamp

Conecta la Lout del detector de movimiento a la L de la lámpara.

## hint:lamp-dark

La lámpara no está encendida. ¿Está el circuito funcionando y el movimiento activado?

## hint:lamp-still-lit

La lámpara sigue encendida. Desactiva el movimiento y sigue ejecutando.

## deeper:hold-time

Un sensor PIR ve los cambios de calor cuando alguien se mueve. Una persona que se queda quieta puede desaparecer de su vista, así que el interruptor mantiene la luz encendida un rato después del último movimiento. Los de verdad te dejan ajustar ese tiempo.
