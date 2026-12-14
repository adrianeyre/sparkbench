<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **Board im Pico-2-Stil** ist der schnellere Nachfolger des Boards im Pico-Stil. Es hat den Chip RP2350, dieselben 40 Pins in derselben Reihenfolge und dieselbe 3,3-V-Logik, sodass eine Schaltung, die für den Pico gebaut ist, auch hier funktioniert. Seine eigene LED liegt an GP25.

Der große Unterschied: Die meisten GPIO-Pins vertragen 5 V. Ein 5-V-Signal von einem Sensor kann direkt in einen Pin gehen, ohne ihm zu schaden. Die analogen Pins GP26, GP27 und GP28 vertragen das nicht, halte 5 V also von ihnen fern. Seine Ausgänge treibt es weiterhin mit 3,3 V.

Nutze es für MicroPython- oder C-Projekte, die mehr Geschwindigkeit brauchen oder 5-V-Sensoren lesen, etwa das Echo eines Ultraschall-Abstandssensors.
