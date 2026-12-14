## title

Sürücü kartında servolar

## summary

Bir PCA9685, yalnızca iki I2C teliyle 16 servoya kadar darbe üretir. Bir tane ekle, sonra sürekli dönen bir servo.

## complete

Kart PCA9685 ile yalnızca iki telle konuşur. Servo darbelerini sonra PCA9685 kendisi üretir. Normal bir servo, darbesinin söylediği açıya gider. Sürekli dönen bir servo aynı darbeyi hız olarak kullanır: 1,5 ms onu durdurur, daha uzunu bir yöne, daha kısası öbür yöne döndürür.

## step:add-driver

Bir **PCA9685 sürücü** ekle. SDA ve SCL pinleri kartın A4 ve A5 pinlerine gider. VCC’si kartın 5V’una, GND’si siyah telin yanına gider. V+ pini kırmızı telin yanına gider: servolar gücünü V+’dan alır. PWM0 pini servonun sinyal bacağına gider.

## step:add-wheel

Bir **sürekli dönen servo** ekle. Sinyal bacağı sürücünün **PWM1** pinine gider. Kırmızı bacağı kırmızı telin yanına, koyu bacağı siyah telin yanına gider. **Çalıştır**’a bas: servo sallanır, tekerlek döner, sonra durur.

## hint:needs-driver

**Parçalar** çekmecesinden bir **PCA9685 sürücü** sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:sda-not-on-pin

Sürücünün SDA’sı, kartın A4 pini ile aynı sütunda olmalı.

## hint:scl-not-on-pin

Sürücünün SCL’si, kartın A5 pini ile aynı sütunda olmalı.

## hint:vplus-not-to-plus

Sürücünün V+’sı kırmızı telle aynı sütunda olmalı.

## hint:pwm0-not-on-servo

Sürücünün PWM0’ı servonun sinyal bacağıyla aynı sütunda olmalı.

## hint:needs-wheel

**Parçalar** çekmecesinden bir **sürekli dönen servo** sürükle.

## hint:signal-not-on-pwm1

Tekerleğin sinyal bacağı, sürücünün PWM1’i ile aynı sütunda olmalı.

## hint:wheel-not-to-plus

Tekerleğin güç bacağı kırmızı telle aynı sütunda olmalı.

## hint:wheel-current

Sürekli dönen servo henüz doğru akımı çekmiyor.

## hint:wheel-still

Tekerlek dönmüyor. Üç bacağını kontrol et: sinyal PWM1’e, güç kırmızıya, toprak siyaha.

## deeper:two-wires

I2C, çiplerin iki telle konuşma yoludur; SDA veri, SCL saat içindir. PCA9685 bir adreste dinler, burada 0x40. Kart ona 16 kanalının her birinde ne kadar darbe genişliği üreteceğini söyler. Bu, kartın kendi pinlerini serbest bırakır.

## deeper:continuous-servo

Sürekli dönen bir servonun içinde konumuna giden geri besleme kesilmiştir. Bir açı bulamaz. Bu yüzden darbe hızı belirler: 1,5 ms dur, 2 ms bir yönde tam hız ve 1 ms öbür yönde tam hızdır.
