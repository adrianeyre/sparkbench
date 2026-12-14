<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **drejeenkoder** er en knap, der kan drejes rundt og rundt uden endestop. Den klikker, når den drejes. Hvert klik er ét **detent**.

Indeni er to kontaktpunkter. Når du drejer ét klik, går benene CLK og DT LAV og tilbage til HØJ, det ene lige før det andet. Hvilket der skifter først, fortæller Programmet, hvilken vej du drejede. Det kaldes et **kvadratursignal**. Printet har 10 kΩ pull-ups på CLK og DT, så tilslut også + og GND.

Tryk knappen ned, og SW-benet forbindes til GND. SW har ingen pull-up, så brug INPUT_PULLUP.

På Værkbænken kan du trække i knappen eller scrolle over den under en kørsel for at dreje den ét klik ad gangen. Encoder-biblioteket tæller fire trin for hvert klik.
