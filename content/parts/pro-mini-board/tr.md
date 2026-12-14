<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Pro Mini tarzı kart**, Uno tarzı kartla aynı çip olan ATmega328P çevresinde yapılmış minicik bir karttır, ama USB soketi ve USB-seri çipi yoktur. Bu, kartın içeride kaldığı yapımlar için onu küçük ve ucuz tutar.

Bir Program yüklemek ya da Seri monitörü kullanmak için altı pinli programlama başlığına bir **USB-seri dönüştürücü** bağlayın: dönüştürücünün TXD'si kartın RXI'sine, RXD'si kartın TXO'suna ve GND GND'ye. Dönüştürücü olmadan kartın Seri yazısı hiçbir yere gitmez.

Onu VCC'ye sabit 5 V ya da 3.3 V vererek ya da kendi regülatörü üzerinden RAW'a 6–12 V vererek besleyin. Ayarı 5 V ya da 3.3 V'u seçer. VCC'de 5.5 V'tan fazlası, RAW'da 12 V'tan fazlası ya da ters bağlanan güç ona zarar verir.
