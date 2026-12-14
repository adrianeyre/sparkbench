<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Moduł sterownika silników L298N** steruje dwoma silnikami DC do przodu lub do tyłu. Prędkość każdego silnika ustawiasz przez PWM, czyli szybkie impulsy włącz i wyłącz, na pinach ENA i ENB.

To płytka z dużym radiatorem, zaciskami śrubowymi dla silników i zasilania oraz pinami IN1 do IN4. Jedno wejście w stanie wysokim, a jego partner w niskim, kręci silnikiem. Oba takie same go zatrzymują. Wyjścia tracą około 2 V, a czerwona dioda LED pokazuje, że jest zasilany.

Często używa się go do dwóch silników kół robota.
