## title

Skicka ett rattvärde från en ESP32-S3

## summary

Ett kort i ESP32-S3-stil kan ansluta till Wi-Fi. Koppla en ratt till stift IO4 så skickar kortet dess värde till en låtsasserver.

## complete

Ditt kort anslöt till låtsas-Wi-Fi och skickade rattens värde. Ratten är en spänningsdelare: dess mittben ger en spänning mellan 0 V och 3,3 V, och kortets ADC gör om den till ett tal. Kortets RGB-lysdiod lyser grönt när en POST lyckas. Ingenting lämnar din webbläsare.

## step:add-knob

**ESP32-S3-kortet** ligger på Arbetsbänken med sitt program laddat. Lägg till en **potentiometer** (en ratt). Ett yttre ben går till kortets stift **3V3** och det andra till dess stift **GND**. Dess mittben går till stift **IO4**. Tryck på **Tips** för att se var.

## step:run

Tryck på **Kör** och öppna **Nätverksmonitor**. Vänta några sekunder. Varje POST bär rattens värde.

## tip:run

Tryck på **Kör**, öppna sedan **Nätverksmonitor** och vänta några sekunder.

## hint:needs-knob

Dra en **potentiometer** från lådan **Delar**.

## hint:knob-not-on-io4

Rattens mittben måste dela kolumn med kortets stift **IO4**.

## hint:knob-not-on-3v3

Ett yttre ben på ratten måste dela kolumn med kortets stift **3V3**.

## hint:knob-not-on-gnd

Det andra yttre benet måste dela kolumn med kortets stift **GND**.

## hint:no-post

Tryck på **Kör** och vänta några sekunder. Kortet måste ansluta till Wi-Fi först.

## deeper:adc-reading

ESP32-S3 har en 12-bitars ADC, så den läser 0 till 4095. Med ratten i mitten ligger IO4 på ungefär 1,65 V, så värdet är ungefär hälften av 4095. Vrid på ratten så visar nästa POST ett nytt tal.
