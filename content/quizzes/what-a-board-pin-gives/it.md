## title

Cosa dà il pin di una scheda

## summary

Ogni scheda ha un pin di alimentazione a una tensione fissa. Calcola cosa dà a un LED.

## question:uno-5v-current

Il pin 5V di una scheda in stile Uno alimenta un resistore da 330 Ω e un LED rosso, che fa cadere circa 2 V. Quale corrente scorre?

## explain:uno-5v-current

Il resistore prende 5 V − 2 V = 3 V. Quindi 3 V ÷ 330 Ω ≈ 9 mA.

## question:mega-5v-pin

Il pin 5V di una scheda in stile Mega alimenta un resistore da 330 Ω e un LED. Quale tensione c’è sul pin 5V?

## explain:mega-5v-pin

Il regolatore della scheda tiene il pin a 5 V. Il LED prende un po’ di corrente, ma il regolatore è abbastanza forte da mantenere la tensione a 5 V.

## question:pico-w-3v3-current

Il pin 3V3 di una scheda in stile Pico W alimenta un resistore da 220 Ω e un LED rosso, che fa cadere circa 1,7 V. Quale corrente scorre?

## explain:pico-w-3v3-current

Il resistore prende 3,3 V − 1,7 V = 1,6 V. Quindi 1,6 V ÷ 220 Ω ≈ 7 mA.

## question:esp32-s3-3v3-pin

Il pin 3V3 di una scheda in stile ESP32-S3 alimenta un resistore da 220 Ω e un LED. Quale tensione c’è sul pin 3V3?

## explain:esp32-s3-3v3-pin

Questa scheda funziona a 3,3 V, non a 5 V. Il suo regolatore tiene il pin 3V3 a 3,3 V mentre il LED si accende.

## question:esp32-3v3-current

Il pin 3V3 di una scheda in stile ESP32 alimenta un resistore da 100 Ω e un LED rosso, che fa cadere circa 1,8 V. Quale corrente scorre?

## explain:esp32-3v3-current

Il resistore prende 3,3 V − 1,8 V = 1,5 V. Quindi 1,5 V ÷ 100 Ω = 15 mA.

## question:pro-mini-adapter-vcc

Una scheda stile Pro Mini non ha una presa USB, quindi un adattatore USB-seriale (con il ponticello su 5 V) si collega ai suoi pin VCC e GND. Il pin VCC della scheda alimenta anche un resistore da 330 Ω e un LED rosso. Che tensione c’è sul pin VCC?

## explain:pro-mini-adapter-vcc

L’adattatore trasforma l’USB del computer nell’alimentazione della scheda e nella sua Serial. Il suo pin VCC passa i 5 V dell’USB, quindi il VCC della scheda è a circa 5 V mentre il LED si accende. La scheda non ha il chip USB per restare piccola, e colleghi l’adattatore quando ti serve.
