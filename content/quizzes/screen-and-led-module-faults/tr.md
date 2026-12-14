## title

Karanlık kalan ekranlar

## summary

Her modül yeşil bir güç LED'iyle seri bağlı. Tek bir hata akımı durdurur ve LED karanlık kalır. Her Devredeki hatayı bul.

## question:ring-16-no-ground

Güç LED'i karanlık, 16 LED'li halka da öyle. Hangi parça gevşemiş?

## hint:ring-16-no-ground

Halkanın güç pinlerinin her birini kontrol et.

## explain:ring-16-no-ground

Halkanın GND pini kendi başına bir sırada. Akımın kaynağa dönecek yolu yok, bu yüzden hiçbir şey yanmıyor.

## question:lcd2004-no-power

Güç LED'i karanlık ve 20×4 LCD hiçbir şey göstermiyor. Sorun ne?

## hint:lcd2004-no-power

LCD'nin VCC pini herhangi bir şeye bağlı mı?

## explain:lcd2004-no-power

VCC pini kendi başına bir sırada. Güç olmadan modül ve arka ışık ikisi de kapalı kalır, LED'in de akımını gönderecek yeri olmaz.

## question:nokia-no-return

Nokia ekranın arka ışık LED'i karanlık kalıyor. Sorun ne?

## hint:nokia-no-return

Akımı arka ışık pininden kaynağa kadar takip et.

## explain:nokia-no-return

GND pini kendi başına bir sırada. Arka ışık akımının kaynağa dönecek yolu yok, bu yüzden LED karanlık kalır.

## question:sh1106-no-return

Güç LED'i karanlık, 1,3" OLED de öyle. Hangi parça gevşemiş?

## hint:sh1106-no-return

OLED'in güç pinlerinin her birini kontrol et.

## explain:sh1106-no-return

GND pini kendi başına bir sırada. Akımın kaynağa dönecek yolu yok, bu yüzden hiçbir şey yanmıyor.

## question:tm1637-wrong-rail

Güç LED'i karanlık, kronometre ekranı da öyle. Hangi kablo yanlış?

## hint:tm1637-wrong-rail

Her güç kablosunun hangi raya bağlı olduğuna bak.

## explain:tm1637-wrong-rail

GND kablosu − yerine + rayında. LED yolunun iki ucu da aynı gerilimde olur, bu yüzden akım akmaz.

## question:strip-unplugged

Güç LED'i karanlık ve LED şerit hiç yanmıyor. Sorun ne?

## hint:strip-unplugged

Şeridin iki güç kablosu da var mı?

## explain:strip-unplugged

Şeridin GND kablosu düzgün takılmamış. Kaynağa dönecek yol olmadığı için akım akmaz.
