## title

Dört tuş, dört lamba

## summary

1×4 bir tuş takımının tek bir ortak teli ve her tuş için bir teli vardır. Her tuş yanındaki lambayı yakar.

## complete

Her tuş kendi LED'ini yaktı. Ortak tel toprağa gider, her tuş teli de pull-up'lı bir pine gider. Bir tuşa basmak pinini toprağa bağlar, böylece pin düşük okur.

## step:start-board

Bir **mikrodenetleyici** kartı, bir **1×4 tuş takımı** ve dört LED bağlı. **Çalıştır**'a bas. LED'ler sönük kalır.

## step:press-key

**Tuş takımını** seç ve **3** tuşuna bas. Kart “Key 3” yazdırır ve üçüncü LED yanar.

## tip:start-board

**Çalıştır**'a bas.

## tip:press-key

Tuş takımını seç ve 3 tuşuna bas.

## hint:needs-keys

Tuş takımı yok. **Parçalar** çekmecesinden bir **1×4 membran tuş takımı** sürükleyip tezgâha bırak ve karta bağla.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:led-lit-early

Hiçbir tuşa basılmadan bir LED yanıyor. Tuş takımının kablolarını kontrol et.

## hint:key-not-seen

Kart tuşu görmedi. **Çalıştır**'a bas, sonra tuş takımını seç ve **3** tuşuna bas. Beş kabloyu kontrol et.

## deeper:pull-up

Kartın pinleri INPUT_PULLUP olarak ayarlı. Bu, çipin içindeki büyük bir dirençle her pini 5 V'a çeker. Basılan bir tuş pini toprağa bağlar ve toprak kazanır. Böylece tuşa basılıyken pin **düşük** okur.
