## title

Düğmeyi izleyen bir çubuk

## summary

8 adreslenebilir LED'den oluşan bir şerit, çubuk grafik yapar. Düğmeyi ne kadar çevirirsen o kadar çok LED yanar.

## complete

Çubuk düğmeyi izliyor. Şerit, tek bir veri kablosu üzerinde uzun bir LED zinciridir. Daha uzun şeritler de aynı şekilde çalışır ama beslemeden çok daha fazla akım gerekir.

## step:add-strip

Bir USB besleme kırmızı raya 5 V verir ve bir düğme zaten **A0**'a bağlı. Kartta bir çubuğu yakan bir **C** Programı var. Okumak için kartı seç.

**RGB LED şerit**'i ekle; **D6**'dan **DIN**'ine **330 Ω'luk bir direnç** bağla. Raylar arasına **1000 µF'lık bir kondansatör** ekle. Şeridin **VCC**'sini **+**'ya, **GND**'sini **−**'ye bağla.

## step:turn-it

**Çalıştır**'a bas. Düğme ortadayken LED'lerin yaklaşık yarısı yeşil bir çubuk olarak yanar. Düğmeyi yukarı aşağı çevir: çubuk büyür ve küçülür.

## tip:turn-it

**Çalıştır**'a bas, sonra düğmeyi çevir.

## hint:needs-strip

**Parçalar** çekmecesinden bir **RGB LED şerit** sürükle.

## hint:strip-not-powered

Şeridin kırmızı **+** rayında **VCC**'ye, mavi **−** rayında **GND**'ye ihtiyacı var.

## hint:needs-capacitor

Raylar arasına **1000 µF'lık bir kondansatör** ekle: **+**'dan **+**'ya, **−**'den **−**'ye.

## hint:strip-dark

Çok az LED yanıyor. Düğmenin orta pininin **A0**'a gittiğini kontrol et. **330 Ω'luk direncin** **D6**'dan **DIN**'e gittiğini, **DOUT**'a gitmediğini kontrol et.

## deeper:current

Her LED tam beyazda yaklaşık 60 mA çekebilir. Sekiz LED neredeyse yarım amper çekebilir, 60 LED'lik bir şerit ise 3,6 A çekebilir. Program düşük bir parlaklık ayarlar ve uzun şeritlerin kartın değil kendi güç kaynaklarının olması gerekir.
