<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**NEO-6M GPS modülü**, tepedeki uyduların sinyallerinden nerede olduğunu hesaplar. Saniyede bir kez bildiklerini, 9600 baud seri hat üzerinden NMEA cümleleri denen metin satırları olarak yollar: saat, tarih, enlem ve boylam ve kaç uydu gördüğü. Her cümle `$` ile başlar ve bir sağlama toplamıyla biter, örneğin `$GPRMC,093000.00,A,5130.04200,N,…`.

Gökyüzüne bakması gereken kare, ten rengi bir yama antenin bulunduğu küçük bir kart üzerindedir. TX'ini kartın RX'ine bağla (ve ona ayar göndermek istersen RX'ini kartın TX'ine) ve topraklarını birleştir. C'de TinyGPS++ ya da Python'da micropyGPS gibi bir kütüphane cümleleri senin için okur.

Simülatörde nerede olduğunu **Enlem** ve **Boylam** Uyaranlarıyla ve kaç uydu gördüğünü seçersin. **Uydu konumu** açılana kadar (ve en az üç uydu görene kadar) saati yollar ama konum yollamaz; gerçek bir modül de kapalı mekânda böyle yapar.

İzleyiciler, haritalar, hız göstergeleri ve kendini uydulardan ayarlayan saatler için uygundur.
