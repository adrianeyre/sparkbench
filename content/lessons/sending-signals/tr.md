## title

Sinyal göndermek

## summary

Bir kart kızılötesi ışık çakmalarıyla bir mesaj gönderir, bir başkası da onu okur.

## overview

Bir TV kumandasının televizyona uzanan bir kablosu yoktur. Mesajını **kızılötesi ışık** çakmaları olarak gönderir. Sen onu göremezsin ama televizyon görür.

Çakmalar rastgele değildir. Kısa ve uzun boşluklardan bir desen oluştururlar. Bu bir koddur. Gönderici kodu yapar, alıcı onu geri okur. İkisi de kod konusunda anlaşmalıdır. Kumandalar sık sık **NEC** denen bir kod kullanır.

Alıcı, içinde bir sensör ve bir yonga bulunan küçük bir parçadır. Sabit ışığı yok sayar ve deseni dinler. Temiz sonucu bir kartın pinine gönderir.

## components

- **Pil**: 9 V, iki kart için.
- **Gönderici kart**: Bir Program çalıştıran mikrodenetleyici. 1, 2 ve 3 tuşlarını saniyede bir gönderir.
- **Direnç**: 220 Ω, kızılötesi LED'i güvende tutmak için.
- **Kızılötesi LED**: çakmaları gönderir.
- **IR alıcı**: çakmaları okur.
- **Alıcı kart**: ikinci bir mikrodenetleyici. Programı her mesajı okur ve LED'i çevirir.
- **LED ve direnç**: sarı, 330 Ω ile.

## circuit

**Çalıştır**'a bas ve alıcı kart için **Seri monitör**'ü aç. Saniyede bir yeni bir tuş gösterir: 12, 24 ve 94.

Her seferinde sarı LED çevrilir. İki kartın sinyallerini hiçbir Kablo birleştirmez. Mesaj boşluğu ışık olarak geçer.

Programını okumak için her kartı seç. Kızılötesi LED'i ters çevirirsen hiçbir şey geçmez.

## maths

Kızılötesi LED'in uçlarında yaklaşık 1,2 V olur. Direnç, 5 V pininin geri kalanını alır:

$$ I = (5 − 1.2) / 220 ≈ 17 mA $$

Kod saniyede yaklaşık 38 000 çakmayla gönderilir. Buna **taşıyıcı** denir. Alıcı yalnızca bu hızı dinler. Bu yüzden bir lamba ya da güneş onu kandıramaz.

Bir NEC mesajı 32 bit uzunluğundadır. Her bit yaklaşık 1,1 ile 2,2 ms sürer. Yani bir mesaj yaklaşık {{ 32 * 0.00169 : s }} sürer.

## deeper:other-ways

Işık, sinyal göndermenin yalnızca bir yoludur. İki kart kablolar üzerinden de konuşabilir. Buna **seri** haberleşme denir; her yön için bir kablo kullanılır. Radyo bunu kablosuz ve doğrudan görüş olmadan yapar. Hepsi aynı işi yapar. Gönderici bir mesajı desene çevirir, alıcı da deseni yeniden mesaja çevirir.
