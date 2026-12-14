## title

SPI OLED üzerinde bir top

## summary

Bu OLED’in dört değil, yedi pini var. Kartın SPI pinlerine bağla ve ekranda bir topu yuvarla.

## complete

Top yuvarlanıyor. SPI bir saat teli ve bir veri teli kullanır, bir de üç tel daha: biri ekranı seçmek için, biri “bu bir komut ya da nokta” demek için, biri de sıfırlamak için. I2C’den hızlıdır ama daha çok tel ister.

## step:add-power

Kartta bir top yuvarlayan **C** Programı var. Okumak için kartı seç.

**OLED ekran (SPI, 7 pinli)** ekle. **GND**’yi **GND**’ye, **VCC**’yi **5V**’a bağla. Sonra beş sinyal teli. **SCK** (saat) **D13**’e, **MOSI** (veri) **D11**’e gider. **CS** **D10**’a, **DC** **D9**’a, **RES** **D8**’e gider.

## step:run-it

**Çalıştır** düğmesine bas. Top ekranda yuvarlanır.

## tip:run-it

**Çalıştır** düğmesine bas ve OLED’e bak.

## hint:needs-oled

Bir **OLED ekran (SPI, 7 pinli)**’yi **Parçalar** çekmecesinden sürükle.

## hint:oled-not-powered

OLED’in **GND**’si **GND**’de, **VCC**’si **5V**’ta olmalı.

## hint:oled-not-wired

Beş sinyal telini kontrol et: **SCK** **D13**’e, **MOSI** **D11**’e, **CS** **D10**’a, **DC** **D9**’a ve **RES** **D8**’e.

## hint:oled-blank

Ekran henüz bir şey göstermiyor. **SCK** ile **MOSI**’nin yer değiştirmediğini kontrol et, sonra **Çalıştır** düğmesine bas.

## deeper:spi

SPI’da kart, yani usta, bitleri MOSI’den gönderir ve SCK’deki bir darbe “şimdi birini oku” der. Çip seçme, CS, yalnızca bu ekranı uyandırmak için alçak olur, bu yüzden birçok parça SCK ve MOSI’yi paylaşabilir.
