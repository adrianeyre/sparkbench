## title

Doksanlardan bir telefon ekranı

## summary

Nokia 5110 ekranı minik, gri ve çok ucuzdur. 3,3 V ile çalışır, bu yüzden onu kartın 3,3 V pininden besle ve bir başlık göster.

## complete

Eski telefon ekranı çalışıyor. Yatayda 84, dikeyde 48 noktası var ve yalnızca 3,3 V ile çalışır. Arka ışık pini bir LED'dir, bu yüzden aynı 3,3 V'u paylaşır.

## step:add-power

Kartta bir başlık yazan bir **C** Programı var. Okumak için kartı seç.

**Nokia 5110** ekranını ekle. **GND**'yi **GND**'ye bağla. **VCC** ve **LIGHT**'ı kartın **3V3** pinine bağla, **5V**'a değil. Sonra beş sinyal kablosu. **SCK** **D13**'e, **MOSI** **D11**'e gider. **CS** **D4**'e, **DC** **D5**'e ve **RES** **D3**'e gider.

## step:run-it

**Çalıştır**'a bas. Başlık, altında bir çizgiyle görünür.

## tip:run-it

**Çalıştır**'a bas ve ekrana bak.

## hint:needs-screen

**Parçalar** çekmecesinden bir **Nokia 5110** ekranı sürükle.

## hint:screen-not-powered

Ekranın **GND**'yi **GND**'ye, **VCC** ve **LIGHT**'ı ise ikisini de **3V3**'e bağlamaya ihtiyacı var.

## hint:screen-not-wired

Beş sinyal kablosunu kontrol et: **SCK** **D13**'e, **MOSI** **D11**'e, **CS** **D4**'e, **DC** **D5**'e ve **RES** **D3**'e.

## hint:screen-blank

Ekran henüz bir başlık göstermiyor. **5V**'a değil **3V3**'e ihtiyacı var, bu yüzden güç kablolarını kontrol et. Sonra **Çalıştır**'a bas.

## deeper:voltage

5110 çipi 3,3 V için yapılmıştır. 5 V'ta zarar görebilir. Bu kart sinyal pinlerinde de 5 V verir; gerçek yapımcılar bunu sinyali düşüren dirençlerle çözer. Simülatör gerçeğinden daha naziktir.
