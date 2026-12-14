<!-- Mission 109. Words only: the circuit and checks are in pico-weather-screen.json. -->

## title

Uno schermo meteo Pico in Python

## summary

Costruisci un piccolo schermo meteo: un programma Python sulla scheda stile Pico legge un DHT22 e mostra la lettura su uno schermo OLED.

## complete

Il tuo schermo meteo funziona. Un sensore, uno schermo e poche righe di Python: è così che il termostato di casa ti mostra com’è la stanza.

## step:add-sensor

Sulla **scheda stile Pico** c’è già un programma **Python**. Seleziona la scheda per leggerlo. Ogni due secondi chiede al **DHT22** la temperatura e l’umidità (quanto è umida l’aria), poi le mostra su uno schermo.

Prima aggiungi il **DHT22**. Collega il suo **VCC** a **3V3**, il suo **DATA** a **GP15** e il suo **GND** a **GND**.

## step:add-screen

Ora aggiungi lo **schermo OLED**. Parla con l’**I2C**: due fili, **SDA** per i dati e **SCL** per il clock. Collega **GND** a **GND**, **VCC** a **3V3**, **SCL** a **GP5** e **SDA** a **GP4**.

## step:run-it

Premi **Avvia**. Dopo un momento lo schermo mostra la temperatura e l’umidità. Seleziona il DHT22 e cambia la sua **Temperatura**: lo schermo la segue due secondi dopo.

## tip:run-it

Premi **Avvia** e guarda lo schermo OLED.

## hint:sensor-not-wired

Il DHT22 ha tre fili da collegare: **VCC** a **3V3**, **DATA** a **GP15** e **GND** a **GND**. Il suo terzo pin resta libero.

## hint:screen-not-wired

Lo schermo ha bisogno di quattro fili: **GND** a **GND**, **VCC** a **3V3**, **SCL** a **GP5** e **SDA** a **GP4**. Controlla che SDA e SCL non siano scambiati.

## hint:screen-blank

Lo schermo non mostra ancora nessuna lettura. Lascialo andare ancora un momento. Se resta vuoto, leggi l’errore sotto il codice: dice quale riga non ha funzionato.

## deeper:one-wire

Il DHT22 manda tutta la sua lettura su un solo filo DATA: 40 bit, fatti di impulsi corti e lunghi. `sensor.measure()` chiede una lettura e decodifica gli impulsi. Il sensore ha bisogno di circa due secondi tra una lettura e l’altra, quindi il programma aspetta due secondi.

## deeper:i2c

L’I2C permette a tanti componenti di usare gli stessi due fili. Ognuno ha un indirizzo, e lo schermo risponde a 0x3C. Il programma non lo scrive mai: `SSD1306_I2C` usa 0x3C se non gliene dai un altro.
