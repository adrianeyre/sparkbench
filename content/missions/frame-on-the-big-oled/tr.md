## title

Büyük OLED'de bir çerçeve

## summary

1,3 inçlik OLED küçüklere benzer, ama içinde farklı bir yonga vardır. Bağla ve bir çerçeve, bir daire ve bir etiket çiz.

## complete

Resim ortada duruyor. Ekranda bir SH1106 yongası var, bu yüzden Program SH1106 kütüphanesini kullanır. Eski kütüphane aynı resmi biraz bir yana kaymış çizerdi.

## step:add-oled

Kartta bir çerçeve ve bir daire çizen bir **C** Programı var. Okumak için kartı seç.

**OLED ekran 1,3" (SH1106)** ekle. **GND**'yi **GND**'ye, **VCC**'yi **5V**'a, **SDA**'yı **A4**'e ve **SCL**'yi **A5**'e bağla.

## step:run-it

**Çalıştır**'a bas. Çerçeve ekrana oturur; daire ve **SH1106** kelimesi ortadadır.

## tip:run-it

**Çalıştır** düğmesine bas ve OLED’e bak.

## hint:needs-oled

**Parçalar** çekmecesinden bir **OLED ekran 1,3" (SH1106)** sürükle.

## hint:oled-not-wired

OLED'in dört kabloya ihtiyacı var: **GND** **GND**'ye, **VCC** **5V**'a, **SDA** **A4**'e ve **SCL** **A5**'e.

## hint:oled-blank

Ekran henüz etiketi göstermiyor. **SDA** ile **SCL**'nin ters olmadığını kontrol et, sonra **Çalıştır**'a bas.

## deeper:chips

SSD1306 yongasının 128 sütunluk belleği vardır. SH1106'nın 132'si vardır ve ekran ortadaki 128'ini gösterir. Yanlış yonga için yazılmış bir Program iki sütun erken başlar, bu yüzden resim kayar. Program işte bu yüzden yongasının adını verir.
