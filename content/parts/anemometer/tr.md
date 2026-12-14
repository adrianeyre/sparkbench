<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Kepçeli anemometre** rüzgâr hızını ölçer. Bir mil üzerindeki üç kepçe rüzgârda döner ve mildeki bir mıknatıs her turda bir kez bir reed anahtarını kapatır. Her 2.4 km/sa rüzgâr için anahtar saniyede bir kez kapanır.

İki kablosu vardır, A ve B: anahtarın iki ucu. Birini INPUT_PULLUP olarak ayarlanmış bir kart pinine, diğerini GND'ye bağlayın; anahtar kapalıyken (burada her turun yarısında) pin LOW okur. Düşen kenarları, en iyisi bir kesmeyle, birkaç saniye boyunca sayın: km/sa = saniyedeki kapanma sayısı × 2.4.

Çalıştır sırasında **Rüzgâr hızı**'nı ayarlayın. Bir hava istasyonunda rüzgâr gülü ve yağmur ölçerle birlikte durur.
