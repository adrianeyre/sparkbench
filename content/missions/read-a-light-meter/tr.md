## title

Bir ışık ölçer oku

## summary

BH1750 ışık ölçer, bir karta ne kadar aydınlık olduğunu lux cinsinden iki kablo üzerinden söyler. Onunla bir gece lambası yap.

## complete

Işık ölçerin çalışıyor. BH1750 ışığı ölçer ve SDA ile SCL pinlerini kullanarak I2C üzerinden karta bir sayı gönderir. Kart lux değerini yazdırır. Işık 50 lx’in altına düştüğünde kartın Programı LED’i yakar, tıpkı bir gece lambası gibi.

## step:add-meter

Bir **BH1750** ışık ölçer ekle. VCC pini kartın **5V** pinine, GND pini siyah kablonun yanına gelsin. SDA’sı kartın **A4**’üne, SCL’si **A5**’ine gitsin. Kart Programını zaten çalıştırıyor.

## step:read-light

**Çalıştır**’a bas. Kart ışık düzeyini yazdırır. Sonra ölçeri seç ve **Işık düzeyi**ni 20 lx’e indir. LED yanar.

## tip:read-light

**Çalıştır**’a bas, sonra ölçeri seç ve **Işık düzeyi**ni aşağı kaydır.

## hint:needs-meter

**Parçalar** çekmecesinden bir **BH1750** sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:vcc-not-to-5v

Ölçerin VCC’si kartın **5V** piniyle aynı sütunda olmalı.

## hint:gnd-not-to-minus

Ölçerin GND’si siyah kabloyla aynı sütunda olmalı.

## hint:sda-not-on-a4

Ölçerin SDA’sı kartın **A4** piniyle aynı sütunda olmalı.

## hint:scl-not-on-a5

Ölçerin SCL’si kartın **A5** piniyle aynı sütunda olmalı.

## hint:no-reading

Kart hiçbir ışık okuması yazdırmadı. **Çalıştır**’a bas ve ölçerden gelen dört kabloyu kontrol et.

## hint:led-lit

LED akımı henüz doğru değil.

## hint:light-still-bright

LED sönük. Ölçeri seç ve Devre çalışırken **Işık düzeyi**ni 50 lx’in altına indir.

## deeper:lux-scale

Lux, bir yüzeye ne kadar ışık düştüğünü ölçer. Karanlık bir oda yaklaşık 1 lx, bir oturma odası yaklaşık 100 lx, bir ofis yaklaşık 500 lx ve parlak güneş 50 000 lx’in üzerindedir. LDR yalnızca değişen bir direnç verir, ama BH1750 gerçek birimlerle bir sayı verir; bu sayı çipin içinde hesaplanır.
