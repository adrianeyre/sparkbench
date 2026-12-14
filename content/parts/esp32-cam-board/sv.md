<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ett **kort i ESP32-CAM-stil** är ett 3,3 V ESP32-wifikort med en liten kamera ovanpå. Under en Körning väljer du bilden framför kameran, och ditt MicroPython-Program läser den med modulen `camera`, till exempel för att märka när något ändras.

Det har en mycket stark vit blixtlysdiod på GPIO 4 och en plats för microSD-kort. Kortplatsen använder GPIO 2, 4 och 12 till 15, så de stiften är upptagna när ett kort används. Det har inget eget USB-uttag: ett riktigt kort programmeras via en USB-till-seriell-adapter på dess U0T- och U0R-stift.

Använd det för kameraprojekt: tända en lampa när någon dyker upp, eller skicka ett meddelande via wifi. I Sparkbench är nätverket ett låtsasnätverk inne i din webbläsare.
