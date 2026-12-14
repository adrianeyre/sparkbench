<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Devrilen kovalı yağmur ölçer**, yağış miktarını ölçer. Bir huni yağmuru, her iki yanında birer kova olan küçük bir tahterevalliye damlatır. Biri 0.2794 mm yağmurla dolunca devrilir, boşalır ve diğerini huninin altına getirir; üzerindeki bir mıknatıs da bir an için bir reed anahtarını kapatır.

İki kablosu vardır, A ve B: anahtarın iki ucu. Birini INPUT_PULLUP olarak ayarlanmış bir kart pinine, diğerini GND'ye bağlayın ve her kısa LOW darbeyi, en iyisi bir kesmeyle, sayın: mm cinsinden yağış = devrilme sayısı × 0.2794.

Çalıştır sırasında **Yağış**'ı mm/sa cinsinden ayarlayın; şiddetli yağmur 10 mm/sa ya da daha fazladır.
