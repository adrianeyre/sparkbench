## title

Bir hobi servosunu süpür

## summary

Hobi servosu bir açıya döner. Küçük bir MG90S ya da büyük bir MG996R tek bir sinyal kablosundan aynı işi yapar.

## complete

Servo 0°'ye, sonra 180°'ye sallanır. Kart her 20 ms'de bir darbe gönderir ve darbe genişliği açıyı belirler. MG90S gibi küçük bir servo ile MG996R gibi güçlü bir servo aynı üç kabloyu kullanır. Büyük olan yalnızca daha fazla akım çeker.

## step:add-servo

Bir **hobi servosu** ekle. **Mikro servo MG90S** iyi bir başlangıçtır; **servo MG996R** ya da sade bir **servo** da olur. Sinyal bacağı kartın 9 numaralı pinine gider. Güç bacağı kırmızı kablonun yanına, toprak bacağı siyah kablonun yanına gider.

## step:run-it

**Çalıştır**'a bas. Servo uçtan uca, saniyede bir kez sallanır. Çektiği akımı görmek için onu seç.

## tip:run-it

**Çalıştır**'a bas. Servo 0°'ye sallanır, bekler, sonra 180°'ye sallanır.

## hint:needs-servo

**Parçalar** çekmecesinden mikro servo MG90S gibi bir **hobi servosu** sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:signal-not-on-pin

Servonun sinyal bacağı kartın 9 numaralı pinle aynı sütunu paylaşmalı.

## hint:power-not-to-plus

Servonun güç bacağı kırmızı kabloyla aynı sütunu paylaşmalı.

## hint:ground-not-to-minus

Servonun toprak bacağı siyah kabloyla aynı sütunu paylaşmalı.

## hint:servo-current

Servo henüz doğru akımı çekmiyor.

## hint:servo-still

Servo güç almıyor. Üç bacağını kontrol et.

## hint:program-silent

**Çalıştır**'a bas ve Programın diğer uca ulaşması için biraz bekle.

## deeper:pulse-width

Hobi servosu her 20 ms'de bir darbe bekler. 0,6 ms'lik darbe 0° demektir, 1,5 ms orta demektir ve 2,4 ms 180° demektir. İçeride küçük bir motor, bir sensör o açıya ulaştığını söyleyene kadar döner.

## deeper:big-and-small

MG90S, plastik ya da metal dişlili küçük bir servodur. MG996R daha büyük ve daha güçlüdür. Büyük bir servo sert itince bir amperden fazla çekebilir, bu yüzden ona kartın 5 V pini yerine kendi kaynağını ver.
