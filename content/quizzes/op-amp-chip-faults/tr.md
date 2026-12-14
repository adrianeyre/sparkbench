## title

Op-amp çip arızaları

## summary

Her op-amp bir LED yakmalı. Her devredeki tek hatayı bul.

## question:tl072-unpowered

LED sönük kalıyor. Hangi kablo yanlış yerde?

## hint:tl072-unpowered

Çipin 8. pini besleme pinidir. Kablosunu takip et.

## explain:tl072-unpowered

8. pine giden kablo bir sütun kaymış, bu yüzden TL072’nin gücü yok ve çıkışı 0 V’ta kalıyor.

## question:ne5532-led-backwards

NE5532’nin çıkışı yüksek, ama LED sönük kalıyor. Sorun ne?

## hint:ne5532-led-backwards

LED’in hangi yöne baktığını kontrol et.

## explain:ne5532-led-backwards

LED ters takılmış, bu yüzden çıkıştan gelen akımı engelliyor.

## question:mcp6002-ground

LED sönük kalıyor. Hangi kablo yanlış raya gidiyor?

## hint:mcp6002-ground

Çipin 4. pini − ’ye gitmeli.

## explain:mcp6002-ground

4. pinden çıkan kablo + rayına gidiyor. İki besleme pini de +’da, bu yüzden MCP6002’nin gücü yok.

## question:lm2904-reference

LM2904 LED’i hiç yakmıyor. Hangi parçanın ayarı yanlış?

## hint:lm2904-reference

− girişi, yaklaşık 4,1 V’ta duran + girişinin altında kalmalı.

## explain:lm2904-reference

Düğme sonuna kadar çevrilmiş, bu yüzden − girişi 4,75 V civarında. Bu, 4,1 V’taki + girişinin üstünde, bu yüzden çıkış alçak kalıyor.

## question:tl071-follower-loose

TL071 izleyicisinin LED’i sönük kalıyor. Hangi parça yanlış yerde?

## hint:tl071-follower-loose

LED direncinin her bacağının bir şeyle aynı sırayı paylaştığını kontrol et.

## explain:tl071-follower-loose

LED direncinin bir bacağı kendi sırasında tek başına, bu yüzden çıkış LED’e ulaşamıyor.
