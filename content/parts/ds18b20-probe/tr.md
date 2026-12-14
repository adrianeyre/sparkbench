<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**DS18B20**, dijital bir termometre çipidir; burada suya, toprağa ya da dondurucuya konabilsin diye su geçirmez bir kablo üzerinde paslanmaz çelik bir tüpün içine kapatılmıştır. −55 ile 125 °C arasını ±0,5 °C hassasiyetle okur; seçtiğin çözünürlüğe göre adımlar 0,5 °C'den 0,0625 °C'ye kadar iner.

**1-Wire** hattı üzerinden konuşur: tek bir veri teli **DQ** (sarı), artı **VDD** (kırmızı) ve **GND** (siyah). Kart her mesaja bir sıfırlama darbesiyle başlar ve her probun kendi 64 bitlik ROM kodu vardır, bu yüzden birçok prob tek bir pini paylaşabilir. DQ, beslemeye **4,7 kΩ**'luk bir pull-up direnci ister: prob ve kart hattı yalnızca düşüğe çeker.

Tam 12 bitlik bir okuma 750 ms sürer. Dönüşüm istemeden okursan, açılış değeri olan 85 °C'yi alırsın.
