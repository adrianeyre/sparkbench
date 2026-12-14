## title

Cómo mueve el calor una nevera

## summary

Una nevera bombea el calor fuera de la caja. Su termostato hace funcionar la bomba mientras dentro haga demasiado calor.

## overview

Una nevera no fabrica frío. **Mueve calor**. Una bomba llamada **compresor** empuja un gas especial por un circuito de tubos.

Dentro de la nevera, el gas se expande y se enfría, así que absorbe calor. Fuera, en la parte de atrás, el compresor lo aprieta y se calienta, así que suelta el calor. Por eso la parte de atrás de una nevera está templada.

Un **aire acondicionado** es la misma máquina: mueve el calor de tu habitación hacia fuera.

El termostato de una nevera funciona al revés que el de una estufa. Se cierra cuando hace **demasiado calor**, para que funcione el compresor, y se abre cuando hace bastante frío.

## components

- **Red eléctrica**: 230 V de corriente alterna.
- **Termostato**: su **Acción** es **Mantener frío**, fijado en 4 °C. Su **Temperatura** es la del aire dentro de la nevera.
- **Lámpara**: se enciende mientras funcionaría el compresor.

## circuit

Pulsa **Ejecutar**. La nevera aún está a temperatura ambiente, así que el termostato está cerrado y la lámpara encendida: el compresor funciona.

Selecciona el termostato y baja su **Temperatura** a 2 °C. Los contactos se abren y la lámpara se apaga: el compresor se para. Súbela a 6 °C y arranca de nuevo.

## maths

El termostato arranca el compresor a:

$$ T_on = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

y lo para a:

$$ T_off = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

## deeper:heat-pumps

Una nevera es una bomba de calor. Mover calor cuesta menos energía que producirlo: una buena bomba de calor mueve 3 o 4 julios de calor por cada julio de electricidad. Al revés, la misma máquina puede calentar una casa tomando calor del aire frío o del suelo de fuera. Esa relación se llama coeficiente de rendimiento.
