<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MAX6675**, bir **K tipi termokupl** okur: uçta birbirine kaynatılmış iki farklı metal, derece başına yaklaşık 41 µV'luk minik bir gerilim üretir. Çip onu yükseltir, kendi uçlarının sıcaklığına göre düzeltir ve çeyrek derece adımlarla **0 ile 1023,75 °C** arasında bir sayıya çevirir.

Yalnızca gönderir, SPI ile: kart **CS**'yi düşüğe çeker ve **SCK** ile **SO**'dan 16 bit saatler. Termokupl açıkken, takılı değilken ya da kırıkken bit 2 kurulur ve kütüphane o zaman NaN okur. Her 0,22 s'de yeni bir okuma hazır olur.

Termokuplar, diğer sensörlerin eridiği yerlerde ölçer: fırınlar, seramik fırınları, tütsüleme fırınları, havyalar ve 3B yazıcı nozulları.
