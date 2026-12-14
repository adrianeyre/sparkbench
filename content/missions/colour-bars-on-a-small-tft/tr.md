## title

Küçük bir TFT'de renk çubukları

## summary

1,8 inçlik TFT renk gösterir. Bağla ve üç çubuk çiz: kırmızı, yeşil ve mavi.

## complete

Üç renk çubuğu. Her nokta 16 bit alır: kırmızı için beş, yeşil için altı ve mavi için beş. Bu bağlantıya sahip herhangi bir küçük TFT aynı işi yapar, yalnızca Programın kitaplığı değişir.

## step:add-power

Kartta çubukları çizen bir **C** Programı var. Okumak için kartı seç.

**1,8" TFT**'yi ekle. **Parçalar** çekmecesindeki her TFT bu pinleri paylaşır, ama bunu kullan. **GND**'yi **GND**'ye bağla. **VCC** ve **LED**'i (arka ışık) **5V**'a bağla. Sonra beş sinyal kablosu. **SCK** **D13**'e, **MOSI** **D11**'e gider. **CS** **D10**'a, **DC** **D9**'a ve **RESET** **D8**'e gider.

## step:run-it

**Çalıştır**'a bas. Üç renk çubuğu çıkar: kırmızı, yeşil ve mavi.

## tip:run-it

**Çalıştır**'a bas ve TFT'ye bak.

## hint:needs-tft

**Parçalar** çekmecesinden bir **1,8" TFT** sürükle.

## hint:tft-not-powered

TFT'nin **GND**'sinin **GND**'ye, **VCC** ve **LED**'in ikisinin de **5V**'a bağlı olması gerekir.

## hint:tft-not-wired

Beş sinyal kablosunu kontrol et: **SCK** **D13**'e, **MOSI** **D11**'e, **CS** **D10**'a, **DC** **D9**'a ve **RESET** **D8**'e.

## hint:tft-blank

Ekran henüz çubuk göstermiyor. **SCK** ile **MOSI**'nin yer değiştirmediğini kontrol et, sonra **Çalıştır**'a bas.

## deeper:rgb565

Bir renk noktası 16 bittir: kırmızı için 5, yeşil için 6 ve mavi için 5. Yeşil fazladan biti alır, çünkü gözlerimiz yeşilleri ayırt etmekte en iyisidir. Bu 65.536 renk verir.
