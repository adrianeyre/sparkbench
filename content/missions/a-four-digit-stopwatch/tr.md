## title

Dört haneli kronometre

## summary

Ortasında iki nokta olan dört haneli bir göstergede dakika ve saniye say. Yalnızca iki sinyal kablosu var.

## complete

Kronometre sayıyor. İki kablo I2C'ye benziyor ama değil: TM1637 çipinin kendi basit sinyali var, bu yüzden kart üzerindeki herhangi iki pin işe yarar.

## step:add-display

Kartta, başladığından beri geçen saniyeleri sayan bir **C** Programı var. Okumak için kartı seç.

**TM1637 4 haneli gösterge**'yi ekle. **GND**'yi **GND**'ye, **VCC**'yi **5V**'a, **CLK**'yı **D2**'ye ve **DIO**'yu **D3**'e bağla.

## step:run-it

**Çalıştır**'a bas. Haneler yukarı doğru sayar, dakika ile saniye arasında iki nokta olur.

## tip:run-it

**Çalıştır**'a bas ve haneleri izle.

## hint:needs-display

**Parçalar** çekmecesinden bir **TM1637 4 haneli gösterge** sürükle.

## hint:display-not-wired

Göstergenin dört kabloya ihtiyacı var: **GND**'den **GND**'ye, **VCC**'den **5V**'a, **CLK**'dan **D2**'ye ve **DIO**'dan **D3**'e.

## hint:display-dark

Gösterge karanlık. **CLK** ile **DIO**'nun yer değiştirmediğini kontrol et, sonra **Çalıştır**'a bas.

## deeper:segments

Her hane yedi segment artı bir noktadır. Çip, tüm segmentleri senin için yanık tutar; hızlıca, her seferinde bir hane. Kart yalnızca ara sıra bir sayı gönderir. İki nokta yalnızca bir segment daha, sayıdaki bir bit ile açılır.
