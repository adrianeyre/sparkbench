## title

Tuş takımında dokunmatik alanlar

## summary

MPR121, on iki alandan herhangi birinin yakınındaki bir parmağı hareketli parça olmadan algılar. Bir kart dokunduğun alanları listeler.

## complete

Dokunmatik tuş takımın çalışıyor. MPR121 çipi, bir parmak yaklaştığında her alandaki küçücük değişimi algılar. Kart ona I2C üzerinden hangi alanlara dokunulduğunu sorar, her alanın numarasını yazdırır ve herhangi bir alana dokunulduğu sürece LED’i yakar.

## step:add-led

**Dokunmatik tuş takımı (MPR121)** zaten Tezgâh’ta ve karta bağlı: VCC **3V3**’e, SDA **A4**’e, SCL **A5**’e. Dokunuşu göstermek için kırmızı bir **LED** ile 220 Ω’luk bir direnç ekle. Direnç, kartın **D13** pininden LED’in uzun bacağına gider. Kısa bacak siyah kablonun yanına gelir.

## step:touch-a-pad

**Çalıştır**’a bas. Tuş takımını seç ve **Dokunmatik alan 5**’e bas. Kart alana dokunulduğunu yazdırır ve LED yanar.

## tip:touch-a-pad

**Çalıştır**’a bas, sonra tuş takımını seç ve **Dokunmatik alan 5**’e bas.

## hint:needs-led

**Parçalar** çekmecesinden bir **LED** sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:keypad-sda-not-on-a4

Tuş takımının SDA Kablosu kartın **A4** pinine ulaşmalı. Zaten bağlı: yerini değiştirme.

## hint:led-not-on-d13

Direnç ve LED, kartın **D13** pininden siyah kabloya bir zincir oluşturmalı. LED’in uzun bacağı dirence bakar.

## hint:no-touch

Kart bir dokunuş görmedi. **Çalıştır**’a bas, sonra **Dokunmatik alan 5**’e bas.

## hint:led-lit

LED akımı henüz doğru değil.

## hint:no-touch-seen

LED sönük. **Çalıştır**’a bas, tuş takımını seç ve **Dokunmatik alan 5**’e bas.

## deeper:capacitive-touch

Bir alanın yakınındaki parmak ona çok az kapasitans ekler. MPR121 her alanı saniyede birçok kez doldurup boşaltır ve değişimi fark eder. Hiçbir şeye basmak gerekmez ve alan ince bir plastik katmanın arkasında durabilir.
