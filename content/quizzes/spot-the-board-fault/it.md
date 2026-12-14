## title

Trova il guasto della scheda

## summary

Ogni scheda accende un LED dal proprio piedino 3,3 V o 5 V. Trova cosa non va.

## question:uno-led-backwards

Una scheda tipo Uno alimenta un LED dal suo piedino 5V. Il LED resta spento. Perché?

## hint:uno-led-backwards

Controlla in che verso è messo il LED.

## explain:uno-led-backwards

Un LED lascia passare la corrente in un solo verso. La sua gamba lunga (l’anodo) deve essere rivolta verso il piedino 5V. Giralo e si accende.

## question:pico-w-loose-resistor

Una scheda tipo Pico W alimenta un LED dal suo piedino 3V3. Il LED resta spento. Cosa non va?

## hint:pico-w-loose-resistor

Guarda dove vanno le gambe del resistore.

## explain:pico-w-loose-resistor

Una gamba del resistore è in una colonna tutta sua, quindi non collega niente. Con un buco nell’anello non passa corrente. Spingi la gamba nella stessa colonna del filo del piedino 3V3.

## question:esp32-s3-tiny-resistor

Una scheda tipo ESP32-S3 alimenta un LED verde dal suo piedino 3V3 attraverso un resistore minuscolo. Cosa va storto?

## hint:esp32-s3-tiny-resistor

Quanta resistenza ha il LED per limitare la sua corrente?

## explain:esp32-s3-tiny-resistor

Un resistore da 1 Ω non limita quasi per niente la corrente. Il LED ne prende molta più di quanta ne sopporti e si brucia. Poche centinaia di ohm lo tengono al sicuro.

## question:nodemcu-led-short

Una scheda tipo NodeMCU alimenta un LED dal suo piedino 3V3. Il LED resta spento. Cosa non va?

## hint:nodemcu-led-short

Guarda le gambe del LED.

## explain:nodemcu-led-short

La gamba corta del LED è in una colonna tutta sua, quindi non collega niente e l’anello è interrotto. Spingila nella stessa colonna del filo GND della scheda.
