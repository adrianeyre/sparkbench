## title

Vad ett kortben ger

## summary

Varje kort har ett strömben med en bestämd spänning. Räkna ut vad det ger en LED.

## question:uno-5v-current

5V-benet på ett Uno-liknande kort matar ett 330 Ω-motstånd och en röd LED, som tappar ungefär 2 V. Vilken ström flyter?

## explain:uno-5v-current

Motståndet tar 5 V − 2 V = 3 V. Då är 3 V ÷ 330 Ω ≈ 9 mA.

## question:mega-5v-pin

5V-benet på ett Mega-liknande kort matar ett 330 Ω-motstånd och en LED. Vilken spänning är det på 5V-benet?

## explain:mega-5v-pin

Kortets regulator håller benet på 5 V. LED:en tar lite ström, men regulatorn är stark nog för att spänningen ska stanna på 5 V.

## question:pico-w-3v3-current

3V3-benet på ett Pico W-liknande kort matar ett 220 Ω-motstånd och en röd LED, som tappar ungefär 1,7 V. Vilken ström flyter?

## explain:pico-w-3v3-current

Motståndet tar 3,3 V − 1,7 V = 1,6 V. Då är 1,6 V ÷ 220 Ω ≈ 7 mA.

## question:esp32-s3-3v3-pin

3V3-benet på ett ESP32-S3-liknande kort matar ett 220 Ω-motstånd och en LED. Vilken spänning är det på 3V3-benet?

## explain:esp32-s3-3v3-pin

Det här kortet går på 3,3 V, inte 5 V. Dess regulator håller 3V3-benet på 3,3 V medan LED:en lyser.

## question:esp32-3v3-current

3V3-benet på ett ESP32-liknande kort matar ett 100 Ω-motstånd och en röd LED, som tappar ungefär 1,8 V. Vilken ström flyter?

## explain:esp32-3v3-current

Motståndet tar 3,3 V − 1,8 V = 1,5 V. Då är 1,5 V ÷ 100 Ω = 15 mA.

## question:pro-mini-adapter-vcc

Ett Pro Mini-liknande kort har inget USB-uttag, så en USB-seriell-adapter (bygeln på 5 V) kopplas till dess VCC- och GND-stift. Kortets VCC-stift matar också ett 330 Ω-motstånd och en röd lysdiod. Vilken spänning ligger på VCC-stiftet?

## explain:pro-mini-adapter-vcc

Adaptern gör datorns USB till kortets ström och dess Serial. Dess VCC-stift skickar vidare USB:ns 5 V, så kortets VCC ligger på ungefär 5 V medan lysdioden lyser. Kortet saknar USB-krets för att vara litet, och du kopplar in adaptern när du behöver den.
