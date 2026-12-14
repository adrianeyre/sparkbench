<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **ESP32-S3-kort** er et raskt mikrokontrollerkort bygget rundt ESP32-S3-WROOM-1-modulen. Det har Wi-Fi og Bluetooth, 44 pinner med 20 analoge innganger, og PWM på hver GPIO-pinne. Det går på 3,3 V, så ikke koble 5 V-signaler rett til pinnene.

Det har to USB-C-kontakter: den ene går gjennom en USB-til-seriell-brikke for opplasting og seriemonitoren, den andre rett til brikkens egen USB. RGB-LED-en på GPIO 48 er en adresserbar LED: du stiller inn fargen med NeoPixel-kode.

Det er bredt, så det dekker de fleste radene på et koblingsbrett. Bruk det til Wi-Fi-duppeditter som trenger mange innganger, programmert i C eller MicroPython.
