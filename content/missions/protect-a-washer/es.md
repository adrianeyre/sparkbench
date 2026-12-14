## title

Proteger una lavadora con un diferencial

## summary

Conecta un interruptor diferencial delante de una lavadora, para que una fuga a tierra la apague.

## complete

Toda la corriente de la lavadora sale por la fase del diferencial y vuelve por su neutro. Si algo se fugara a tierra, el diferencial lo notaría y saltaría. Nunca trabajes con la red eléctrica real: esto es una simulación.

## step:wire-the-rcd-in

Añade un **Interruptor diferencial**. Conecta la L de la alimentación a su **Lin** y la N de la alimentación a su **Nin**.

## step:wire-the-washer

Conecta la **Lout** del diferencial a la L de la lavadora, y su **Nout** a la N de la lavadora. La E de la lavadora ya está conectada a tierra.

## step:run-the-washer

Pulsa **Ejecutar**. La lavadora consume unos 8,7 A a través del diferencial, y no hay ninguna fuga.

## tip:wire-the-rcd-in

Tanto la fase como el neutro pasan por un diferencial.

## tip:wire-the-washer

Los terminales de salida están en el lado del diferencial que da a la lavadora.

## tip:run-the-washer

Pulsa Ejecutar y déjalo funcionando.

## hint:rcd-live-in

Conecta la L de la alimentación a la Lin del diferencial.

## hint:rcd-neutral-in

Conecta la N de la alimentación a la Nin del diferencial.

## hint:washer-live

Conecta la Lout del diferencial a la L de la lavadora.

## hint:washer-neutral

Conecta la Nout del diferencial a la N de la lavadora.

## hint:washer-off

No pasa corriente por el diferencial. ¿Está el circuito funcionando?

## deeper:thirty-milliamps

Un diferencial compara la corriente que sale por la fase con la que vuelve por el neutro. Deberían coincidir. Si faltan 30 mA o más, está fluyendo por donde no debe, quizá por una persona. El diferencial corta la corriente en una fracción de segundo.
