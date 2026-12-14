## title

Karşılaştırıcı çip arızaları

## summary

Her karşılaştırıcı çıkışını alçağa çekip LED’i yakmalı. Bunu neyin engellediğini bul.

## question:lm2903-unpowered

LED sönük kalıyor. Hangi kablo yanlış yerde?

## hint:lm2903-unpowered

Bir çipin besleme pininde güç olmalı. Onu + rayına kadar takip et.

## explain:lm2903-unpowered

LM2903’ün besleme pinine giden kablo bir sütun kaymış. Güç olmadan çıkışını alçağa çekemez.

## question:lm2903-led-backwards

LM2903 alçağa çekiyor ama LED sönük kalıyor. Sorun ne?

## hint:lm2903-led-backwards

LED, + ile çıkış arasında hangi yöne bakmalı?

## explain:lm2903-led-backwards

LED ters takılmış, bu yüzden çıkışa giren akımı engelliyor.

## question:lm2901-reference

LED sönük kalıyor. Hangi direncin değeri yanlış?

## hint:lm2901-reference

- girişi − girişinin altında olmalı. + girişini hangi direnç belirliyor?

## explain:lm2901-reference

- girişindeki alt direnç 4,7 kΩ değil, 47 kΩ. Bu, + girişini − girişinin üstüne çıkarır, bu yüzden LM2901’in çıkışı kapalı kalır.

## question:lm2901-unpowered

LED sönük kalıyor. Hangi kablo yanlış yerde?

## hint:lm2901-unpowered

Çipin 3. pini besleme pinidir.

## explain:lm2901-unpowered

3. pine giden kablo bir sütun kaymış, bu yüzden LM2901’in gücü yok.
