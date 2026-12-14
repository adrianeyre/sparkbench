## title

Vier Tasten, vier Lampen

## summary

Eine 1×4-Tastatur hat einen gemeinsamen Draht und einen Draht pro Taste. Jede Taste lässt die Lampe daneben leuchten.

## complete

Jede Taste ließ ihre eigene LED leuchten. Der gemeinsame Draht geht an Masse, und jeder Tastendraht geht an einen Pin mit Pull-up. Drückst du eine Taste, wird ihr Pin mit Masse verbunden, also liest der Pin low.

## step:start-board

Eine **Mikrocontroller**-Platine, eine **1×4-Tastatur** und vier LEDs sind verdrahtet. Drücke **Start**. Die LEDs bleiben dunkel.

## step:press-key

Wähle die **Tastatur** aus und drücke die Taste **3**. Die Platine gibt „Key 3“ aus, und die dritte LED leuchtet.

## tip:start-board

Drücke **Start**.

## tip:press-key

Wähle die Tastatur aus und drücke die Taste 3.

## hint:needs-keys

Die Tastatur fehlt. Ziehe eine **1×4-Folientastatur** aus der Schublade **Bauteile** auf die Werkbank und verbinde sie mit der Platine.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:led-lit-early

Eine LED leuchtet, bevor eine Taste gedrückt wurde. Prüfe die Drähte der Tastatur.

## hint:key-not-seen

Die Platine hat die Taste nicht bemerkt. Drücke **Start**, wähle dann die Tastatur aus und drücke die Taste **3**. Prüfe die fünf Drähte.

## deeper:pull-up

Die Pins der Platine sind auf INPUT_PULLUP gestellt. Dabei zieht ein großer Widerstand im Chip jeden Pin auf 5 V hoch. Eine gedrückte Taste verbindet den Pin mit Masse, und Masse gewinnt. Also liest der Pin **low**, solange die Taste gedrückt ist.
