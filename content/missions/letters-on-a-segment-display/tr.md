## title

Segment göstergede harfler

## summary

Yedi segment yalnızca birkaç harf çizebilir. 14 segmentli gösterge gerçek kelimeler yazabilir. Ona COOL dedir.

## complete

Gösterge COOL yazıyor. Karakter başına on dört segment bütün alfabe için yeter, ve arkadaki küçük bir çip, HT16K33, harfleri I2C üzerinden alır.

## step:add-display

Kartta dört harf yazan bir **C** Programı var. Okumak için kartı seç.

**14 segmentli göstergeyi** ekle. **GND**'yi **GND**'ye, **VCC**'yi **5V**'a, **SDA**'yı **A4**'e ve **SCL**'yi **A5**'e bağla.

## step:run-it

**Çalıştır**'a bas. Gösterge **COOL** yazar. Programda bir harfi değiştir ve yeniden çalıştır.

## tip:run-it

**Çalıştır**'a bas ve göstergeyi oku.

## hint:needs-display

**Parçalar** çekmecesinden bir **14 segmentli gösterge** sürükle.

## hint:display-not-wired

Göstergenin dört kabloya ihtiyacı var: **GND** **GND**'ye, **VCC** **5V**'a, **SDA** **A4**'e ve **SCL** **A5**'e.

## hint:display-dark

Gösterge karanlık. **SDA** ile **SCL**'nin yer değiştirmediğini kontrol et. Program onu 0x70 adresinde arar, bu yüzden **Adres** ayarına dokunma.

## deeper:address

I2C'de her parçanın bir adresi vardır, ev numarası gibi. Bu gösterge 0x70'te başlar ve lehim pedleri onu 0x77'ye kadar kaydırabilir. Program doğru numarayı sormalı, yoksa kimse cevap vermez.
