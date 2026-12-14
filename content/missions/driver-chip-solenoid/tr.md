## title

Bir çiple solenoid çalıştır

## summary

Bir ULN2803, sekiz transistör anahtarı ve onları koruyan diyotları barındırır. Tek bir giriş, 12 V’luk bir solenoidi çeker.

## complete

Düğmeyi basılı tuttun ve solenoid çekti. ULN2803, sekiz Darlington anahtardan oluşan bir dizidir. Her biri büyük bir yükü − hattına çekebilir. COM pini, yerleşik diyotları + hattına bağlar; böylece solenoid kapanırken oluşan gerilim sivrisi yakalanır. Fazladan diyota ihtiyacın olmadı.

## step:add-driver

Bir **ULN2803 sürücü çipi** ekle. Ortadaki boşluğun üzerine koy. Pin 1’i 10 kΩ direncin yanına gider. Pin 9’u siyah telin yanına gider. COM pini olan Pin 10, kırmızı telin yanına gider.

## step:add-solenoid

Bir **solenoid** ekle. Bu besleme için **12 V**’luk olan doğrudur. Bir bacağı kırmızı telin yanına gider. Diğeri çipin Pin 18’ine gider. **Çalıştır**’a bas, düğmeyi seç ve **Basılı tut**’u kullan: solenoid çeker.

## hint:needs-driver

**Parçalar** çekmecesinden bir **ULN2803 sürücü** sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:input-not-on-resistor

Pin 1, 10 kΩ dirençle aynı sütunda olmalı.

## hint:ground-not-low

Pin 9, siyah telle aynı sütunda olmalı.

## hint:com-not-high

Pin 10 (COM), kırmızı telle aynı sütunda olmalı.

## hint:needs-solenoid

**Parçalar** çekmecesinden bir **solenoid** sürükle.

## hint:solenoid-not-to-plus

Solenoidin bir bacağı kırmızı telle aynı sütunda olmalı.

## hint:solenoid-not-on-chip

Solenoidin diğer bacağı çipin Pin 18’iyle aynı sütunda olmalı.

## hint:solenoid-current

Solenoid henüz doğru akımı almıyor.

## hint:solenoid-off

Solenoid duruyor. Düğmeyi seç ve **Basılı tut**’u kullan. Çipin Pin 9 ve Pin 10’unun bağlı olduğunu kontrol et.

## deeper:arrays-of-switches

ULN2003 bu anahtarlardan yedi, ULN2803 ise sekiz tane barındırır. Büyük bir yük için birini, bir sıra yük için hepsini kullan: röleler, lambalar ya da bir step motorun bobinleri. Her çıkış yaklaşık 500 mA çekebilir.
