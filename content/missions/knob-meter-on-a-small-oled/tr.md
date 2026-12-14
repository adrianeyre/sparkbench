## title

Küçük bir OLED'de düğmeli ölçer

## summary

Bir düğme 0 ile 1023 arasında bir sayı ayarlar. Bunu yalnızca 32 nokta yüksekliğindeki ince bir OLED'de, buna göre dolan bir çubukla göster.

## complete

Küçük ekran düğmeyi izliyor. Bu kablolamayla her OLED çalışırdı: hepsi dört kabloyu paylaşır, güç, toprak, SCL ve SDA, ve Program ekran boyutunu seçer.

## step:add-oled

Kartta **C** Programı var ve bir düğme zaten **A0**'a bağlı. Programı okumak için kartı seç.

Bir **OLED ekran (128×32)** ekle. **Parçalar** çekmecesindeki herhangi bir küçük OLED olur, ama bunu kullan. **GND**'yi **GND**'ye, **VCC**'yi **5V**'a, **SDA**'yı **A4**'e ve **SCL**'yi **A5**'e bağla.

## step:turn-it

**Çalıştır**'a bas. Sayı ve çubuk düğmeyi izler. Düğmeyi sonuna kadar çevir: çubuk ekranı doldurur.

## tip:turn-it

**Çalıştır**'a bas, sonra düğmeyi yukarı çevir.

## hint:needs-oled

**Parçalar** çekmecesinden bir **OLED ekran (128×32)** sürükle.

## hint:oled-not-wired

OLED'in dört kabloya ihtiyacı var: **GND** **GND**'ye, **VCC** **5V**'a, **SDA** **A4**'e ve **SCL** **A5**'e.

## hint:oled-blank

Ekran henüz hiçbir şey göstermiyor. **SDA** ile **SCL**'nin yer değiştirmediğini kontrol et, sonra **Çalıştır**'a bas.

## deeper:sizes

128×32 OLED'in genişliği 128, yüksekliği 32 nokta: yaygın 128×64 olanın yarı yüksekliği. Aynı çipi ve aynı dört kabloyu kullanır. Yalnızca Program değişir: 64 yerine 32 yazar.
