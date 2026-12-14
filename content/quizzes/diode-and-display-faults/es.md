## title

Diodos y displays con fallos

## summary

Cada circuito debería funcionar, pero algo falla. Encuéntralo.

## question:guard-1n4007

Un diodo 1N4007 protege este LED, pero el LED sigue apagado. ¿Qué falla?

## hint:guard-1n4007

Mira la franja del diodo. ¿Hacia dónde debería mirar?

## explain:guard-1n4007

El 1N4007 está al revés, así que bloquea la corriente. La franja (el cátodo) debe mirar al LED, lejos de la pila.

## question:guard-bat85

Un diodo Schottky BAT85 alimenta este LED, pero el LED sigue apagado. ¿Qué falla?

## hint:guard-bat85

Un diodo Schottky sigue siendo un diodo. ¿Hacia dónde mira su franja?

## explain:guard-bat85

El BAT85 está girado, así que bloquea la corriente. Dale la vuelta y el LED se enciende.

## question:zener-backwards

Un diodo Zener de 5,1 V debería mantener 5,1 V para el LED, pero el LED sigue apagado. ¿Qué falla?

## hint:zener-backwards

Un Zener solo mantiene su tensión cuando está en inversa: franja hacia +.

## explain:zener-backwards

El Zener está al revés. En directa actúa como un diodo normal y solo mantiene 0,7 V, que es muy poco para el LED. En inversa mantiene 5,1 V.

## question:anode-common-to-minus

El segmento a de un display de ánodo común y un LED están en serie, y los dos deberían brillar, pero siguen apagados. ¿Qué falla?

## hint:anode-common-to-minus

¿Adónde debería ir la pata común de un display de ánodo común?

## explain:anode-common-to-minus

La pata común está en −, pero un display de ánodo común la necesita en +. Entonces cada segmento se enciende cuando se tira de él hacia − a través de su resistencia.

## question:rgb-common-to-minus

La pata roja de un LED RGB de ánodo común y un LED están en serie, y los dos deberían brillar, pero siguen apagados. ¿Qué falla?

## hint:rgb-common-to-minus

¿Adónde debería ir la pata común de un LED RGB de ánodo común?

## explain:rgb-common-to-minus

La pata común está en −, pero un LED de ánodo común la necesita en +. Con los dos extremos en −, no puede circular corriente.

## question:bar-loose

Un segmento de una barra de LED y un LED están en serie, y los dos deberían brillar, pero siguen apagados. ¿Qué falla?

## hint:bar-loose

Comprueba que cada pata del segmento encendido comparte columna con un Cable.

## explain:bar-loose

La pata del cátodo del segmento está en una columna propia. Nada la une al LED, así que no puede circular corriente por el segmento.

## question:bridge-ac-open

Un puente rectificador debería encender el LED, pero el LED sigue apagado. ¿Qué falla?

## hint:bridge-ac-open

Mira las dos patas ~ del puente.

## explain:bridge-ac-open

Una pata ~ del puente no está unida a la alimentación. El puente necesita las dos patas ~ conectadas, o no puede circular corriente por él.
