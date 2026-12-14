## title

Arka ışıklar ve dirençleri

## summary

Bir ekranın arka ışık pini, içinde kendi direnci olan bir yüktür. Önüne bir direnç koy ve pindeki gerilimi hesapla.

## question:nokia-backlight-pin

Bir Nokia 5110, 3,3 V ile çalışır. 100 Ω'luk bir direnç 3,3 V'tan arka ışık pinine gider. Arka ışığın içinde 330 Ω var. Arka ışık pinindeki gerilim nedir?

## explain:nokia-backlight-pin

İki direnç bir bölücü oluşturur: 100 Ω, 330 Ω'un üstünde. Pin, 3,3 V'un 330 ÷ 430'unu alır, yani yaklaşık 2,5 V.

## question:st7735-backlight-pin

1,8" bir TFT 5 V'ta çalışıyor. 300 Ω'luk bir direnç 5 V'tan LED pinine gider. Arka ışık 150 Ω gibi akım çeker. LED pinindeki gerilim nedir?

## explain:st7735-backlight-pin

Bu bir bölücü: 300 Ω, 150 Ω'un üstünde. Pin, 5 V'un 150 ÷ 450'sini alır, yani yaklaşık 1,7 V. Arka ışık sönük olurdu.

## question:ili9341-backlight-pin

2,4" bir TFT 5 V'ta çalışıyor. 100 Ω'luk bir direnç 5 V'tan LED pinine gider. Büyük arka ışık 68 Ω gibi akım çeker. LED pinindeki gerilim nedir?

## explain:ili9341-backlight-pin

Bu bir bölücü: 100 Ω, 68 Ω'un üstünde. Pin, 5 V'un 68 ÷ 168'ini alır, yani yaklaşık 2,0 V. Büyük ekran küçüğünden daha çok akım çeker, bu yüzden aynı direnç daha çok gerilim düşürür.

## question:lcd1602-backlight-current

16×2 bir LCD'nin arka ışığının içinde 100 Ω'luk bir direnç, sonra yaklaşık 3 V düşüren beyaz bir LED var. 220 Ω'luk bir direnç 5 V'tan A pinine gider, K ise 0 V'a gider. Yaklaşık hangi akım akar?

## explain:lcd1602-backlight-current

Dirençler toplam 320 Ω eder. LED yaklaşık 3 V alır, yani üzerlerinde 2 V kalır. 2 ÷ 320 yaklaşık 6 mA eder. Gerçek cevap biraz farklıdır, çünkü bir LED'in gerilim düşümü akımla değişir.

## question:lcd2004-supply-current

Arka modüllü 20×4 bir LCD, 200 Ω'luk bir direnç gibi akım çeker. 100 Ω'luk bir direnç 5 V ile VCC'si arasındadır. Hangi akım akar?

## explain:lcd2004-supply-current

İki direnç seri bağlıdır: toplam 300 Ω. 5 V ÷ 300 Ω yaklaşık 17 mA eder. Bunun en büyük kısmı arka ışıktır.
