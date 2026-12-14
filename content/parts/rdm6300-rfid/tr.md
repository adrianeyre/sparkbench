<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**RDM6300**, kapılar ve mesai saatleri için kullanılan eski tür kart ve anahtarlıklar olan **125 kHz** EM4100 etiketlerini okur. Başlamak için kütüphaneye ihtiyaç duymaz: bir etiket düz anten bobinine yaklaşınca etiketin kimliğini **TX** üzerinden **9600 baud** hızında, etiket orada kaldıkça tekrar tekrar gönderir.

Her mesaj 14 bayttır: başlangıç için **0x02**, **10 onaltılık karakter** (bir sürüm baytı ve 4 baytlık kimlik), **2 onaltılık karakter** sağlama toplamı (beş baytın hepsi XOR ile birleştirilir) ve bitiş için **0x03**. TX'ini kartın RX'ine bağlayın; RX'i kullanılmaz.

Yalnızca **5 V** ile çalışır. Etiketleri 13.56 MHz MIFARE kartlarıyla aynı değildir: bir RC522 ya da PN532 onları okuyamaz, o da onlarınkini okuyamaz. Bir etiket seçmek için **Okuyucuya tutulan etiket** Uyarısını kullanın. Kapı girişleri, mesai saatleri ve her etiketi tanıyan evcil hayvan mama kapları için uygundur.
