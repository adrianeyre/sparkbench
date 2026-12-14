## title

Bir kart pininin verdiği

## summary

Her kartın belirli bir gerilimde bir güç pini vardır. Bir LED'e ne verdiğini hesapla.

## question:uno-5v-current

Uno tarzı bir kartın 5V pini, 330 Ω'luk bir direnci ve yaklaşık 2 V düşüren kırmızı bir LED'i besler. Hangi akım akar?

## explain:uno-5v-current

Direnç 5 V − 2 V = 3 V alır. Sonra 3 V ÷ 330 Ω ≈ 9 mA.

## question:mega-5v-pin

Mega tarzı bir kartın 5V pini, 330 Ω'luk bir direnci ve bir LED'i besler. 5V pinindeki gerilim nedir?

## explain:mega-5v-pin

Kartın regülatörü pini 5 V'ta tutar. LED biraz akım çeker ama regülatör, gerilimin 5 V'ta kalması için yeterince güçlüdür.

## question:pico-w-3v3-current

Pico W tarzı bir kartın 3V3 pini, 220 Ω'luk bir direnci ve yaklaşık 1,7 V düşüren kırmızı bir LED'i besler. Hangi akım akar?

## explain:pico-w-3v3-current

Direnç 3,3 V − 1,7 V = 1,6 V alır. Sonra 1,6 V ÷ 220 Ω ≈ 7 mA.

## question:esp32-s3-3v3-pin

ESP32-S3 tarzı bir kartın 3V3 pini, 220 Ω'luk bir direnci ve bir LED'i besler. 3V3 pinindeki gerilim nedir?

## explain:esp32-s3-3v3-pin

Bu kart 5 V'ta değil, 3,3 V'ta çalışır. Regülatörü, LED parlarken 3V3 pinini 3,3 V'ta tutar.

## question:esp32-3v3-current

ESP32 tarzı bir kartın 3V3 pini, 100 Ω'luk bir direnci ve yaklaşık 1,8 V düşüren kırmızı bir LED'i besler. Hangi akım akar?

## explain:esp32-3v3-current

Direnç 3,3 V − 1,8 V = 1,5 V alır. Sonra 1,5 V ÷ 100 Ω = 15 mA.

## question:pro-mini-adapter-vcc

Pro Mini tarzı kartın USB soketi yoktur, bu yüzden bir USB-seri adaptör (atlama teli 5 V'ta) kartın VCC ve GND pinlerine takılır. Kartın VCC pini ayrıca 330 Ω'luk bir direnci ve kırmızı bir LED'i besler. VCC pininde kaç volt vardır?

## explain:pro-mini-adapter-vcc

Adaptör, bilgisayarın USB'sini kartın gücüne ve Serial bağlantısına çevirir. VCC pini USB'nin 5 V'unu aktarır, bu yüzden LED yanarken kartın VCC'si yaklaşık 5 V'tur. Kart küçük kalmak için USB çipini içermez; adaptörü gerektiğinde takarsın.
