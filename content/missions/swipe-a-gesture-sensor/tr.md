## title

Bir hareket sensörünü kaydır

## summary

APDS-9960 yanından geçen bir elin kaydırışını görür. Bir kart her kaydırmayı yanan bir LED'e çevirir.

## complete

Hareket sensörün çalışıyor. APDS-9960'ın, geçen bir eli gören dört minik ışık sensörü var. Kart ona I2C üzerinden elin hangi yöne gittiğini sorar, cevabı yazdırır ve o LED'i yakar. 3,3 V ile çalışır, bu yüzden VCC'si kartın 3V3 pinine bağlanır.

## step:add-sensor

Bir **APDS-9960 hareket sensörü** ekle. VCC'si kartın **3V3** pinine gider, zarar verebilecek 5V pinine **değil**. GND'si siyah kablonun yanına, SDA'sı **A4**'e, SCL'si **A5**'e gider.

## step:swipe-left

**Çalıştır**'a bas. Sensörü seç ve **Sola kaydır**'a bas. Kart Left yazdırır ve sarı LED yanar.

## tip:swipe-left

**Çalıştır**'a bas, sonra sensörü seç ve **Sola kaydır**'a bas.

## hint:needs-sensor

**Parçalar** çekmecesinden bir **APDS-9960 hareket sensörü** sürükle.

## hint:short-circuit

- ve − taraflar doğrudan birleşmiş. Onları birleştiren kabloyu çıkar.

## hint:vcc-not-to-3v3

Sensörün VCC'si kartın **3V3** piniyle aynı sütunu paylaşmalı.

## hint:gnd-not-to-minus

Sensörün GND'si siyah kabloyla aynı sütunu paylaşmalı.

## hint:sda-not-on-a4

Sensörün SDA'sı kartın **A4** piniyle aynı sütunu paylaşmalı.

## hint:scl-not-on-a5

Sensörün SCL'si kartın **A5** piniyle aynı sütunu paylaşmalı.

## hint:no-swipe

Kart bir kaydırma görmedi. **Çalıştır**'a bas, sonra **Sola kaydır**'a bas.

## hint:left-lit

Sarı LED'in akımı henüz doğru değil.

## hint:no-swipe-seen

Sarı LED karanlık. **Çalıştır**'a bas, sensörü seç ve **Sola kaydır**'a bas.

## deeper:more-than-gestures

APDS-9960 dört iş yapar. Hareketleri, bir elin ne kadar yakın olduğunu, önündeki rengi ve oda ışığını okur. Her biri parçanın üzerinde ayrı bir uyarandır. Bu Görev yalnızca hareketleri kullanır.
