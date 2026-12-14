<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MCP2515 modülü**, bir kartı arabaların ve makinelerin kullandığı ağ olan **CAN hattına** bağlar. MCP2515 denetleyicisi kartla **SPI** üzerinden konuşur (SCK, SI, SO, CS ve INT), bir TJA1050 alıcı-vericisi de vidalı klemensteki hat çiftini, **CANH** ve **CANL**'yi sürer.

Her mesajın bir kimliği vardır ve iki düğüm aynı anda konuşursa, iki mesaj da bozulmadan daha küçük kimlik kazanır. Diğer tüm düğümler iyi bir mesajı onaylar, bu yüzden hatta tek başına olan bir düğüm yanıt alamaz.

Modülde **8 MHz kristal** vardır (bazılarında 16 MHz). Program aynı kristali belirtmelidir (`MCP_8MHZ`), yoksa bit hızı yanlış çıkar ve başka hiçbir düğüm onu anlamaz. Bir hattaki her düğümün aynı bit hızına ihtiyacı vardır. Hattın her iki ucunda CANH ile CANL arasına bir **120 Ω sonlandırıcı** koyun: **J1 köprüsü** bir tane takar, burada bu **120 Ω sonlandırıcı takılı** Ayarıdır. CANH'yi CANH'ye, CANL'yi CANL'ye bağlayın.

Alıcı-vericisi için **5 V** gerekir. Araba arıza teşhisi, robotlar ve denetleyicileri tek bir tel çiftini paylaşan makineler için uygundur.
