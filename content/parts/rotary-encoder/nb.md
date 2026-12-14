<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **dreiekoder** er en knott som vris rundt og rundt uten endestopp. Den klikker mens den vris. Hvert klikk er ett **rastpunkt**.

Inni er det to bryterkontakter. Når du vrir ett klikk, går pinnene CLK og DT LOW og tilbake til HIGH, den ene like før den andre. Hvilken som endrer seg først, forteller Programmet hvilken vei du vred. Dette kalles et **kvadratur**-signal. Kortet har 10 kΩ pull-up på CLK og DT, så koble også + og GND.

Trykk ned knotten, og SW-pinnen kobles til GND. SW har ingen pull-up, så bruk INPUT_PULLUP.

På benken kan du dra i knotten eller rulle over den under en kjøring for å vri den ett klikk om gangen. Encoder-biblioteket teller fire steg for hvert klikk.
