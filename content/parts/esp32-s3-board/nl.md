<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **ESP32-S3-board** is een snel microcontrollerboard rond de ESP32-S3-WROOM-1-module. Het heeft Wi-Fi en Bluetooth, 44 pinnen met 20 analoge ingangen, en PWM op elke GPIO-pin. Het werkt op 3,3 V, dus sluit geen 5 V-signalen rechtstreeks aan op de pinnen.

Het heeft twee USB-C-aansluitingen: een gaat via een USB-naar-serieel-chip voor uploaden en de seriële monitor, de andere rechtstreeks naar de eigen USB van de chip. De RGB-led op GPIO 48 is een adresseerbare led: je stelt de kleur in met NeoPixel-code.

Het is breed, dus het beslaat de meeste rijen van een breadboard. Gebruik het voor Wi-Fi-gadgets die veel ingangen nodig hebben, geprogrammeerd in C of MicroPython.
