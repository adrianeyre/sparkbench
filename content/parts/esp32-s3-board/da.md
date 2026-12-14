<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **ESP32-S3-board** er et hurtigt mikrocontrollerboard bygget omkring ESP32-S3-WROOM-1-modulet. Det har Wi-Fi og Bluetooth, 44 ben med 20 analoge indgange og PWM på hvert GPIO-ben. Det arbejder på 3,3 V, så forbind ikke 5 V-signaler direkte til dets ben.

Det har to USB-C-stik: Det ene går gennem en USB-til-seriel-chip til upload og den serielle monitor, det andet direkte til chippens eget USB. Dets RGB-LED på GPIO 48 er en adresserbar LED: Du indstiller dens farve med NeoPixel-kode.

Det er bredt, så det dækker de fleste rækker på et fumlebræt. Brug det til Wi-Fi-dimser, der har brug for mange indgange, programmeret i C eller MicroPython.
