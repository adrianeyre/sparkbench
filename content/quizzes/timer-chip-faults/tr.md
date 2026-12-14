## title

Zamanlayıcı çip arızaları

## summary

Her zamanlayıcı çipi bir LED’i yanıp söndürmeli. Her devredeki hatayı bul.

## question:icm7555-reset

LED hiç yanıp sönmüyor. Hangi kablo yanlış raya gidiyor?

## hint:icm7555-reset

Zamanlayıcının çalışması için 4. pin (reset) yüksek tutulmalı.

## explain:icm7555-reset

4. pinden çıkan kablo − rayına gidiyor. Alçak bir reset ICM7555’i durdurur ve çıkışı alçak kalır.

## question:tlc555-no-power

LED hiç yanıp sönmüyor. Hangi kablo yanlış yerde?

## hint:tlc555-no-power

8. pin çipin beslemesidir. Kablosunu takip et.

## explain:tlc555-no-power

8. pine giden kablo bir sütun kaymış, bu yüzden TLC555’in gücü yok.

## question:lmc555-led-backwards

LMC555 çalışıyor, ama LED hiç yanmıyor. Sorun ne?

## hint:lmc555-led-backwards

LED’in hangi yöne baktığını kontrol et.

## explain:lmc555-led-backwards

LED ters takılmış, bu yüzden çıkıştan gelen akımı engelliyor.

## question:icm7556-second-reset

Yeşil LED yanıp sönüyor, ama kırmızı hiç yanıp sönmüyor. Hangi kablo yanlış raya gidiyor?

## hint:icm7556-second-reset

Her zamanlayıcının kendi reset pini var: 4 ve 10.

## explain:icm7556-second-reset

10. pin − ’ye bağlı, bu yüzden ICM7556’nın ikinci zamanlayıcısı resette tutuluyor. İlk zamanlayıcı yine de çalışıyor.

## question:icm7556-no-power

LED’lerin hiçbiri yanıp sönmüyor. Hangi kablo yanlış yerde?

## hint:icm7556-no-power

14. pin çipin beslemesidir.

## explain:icm7556-no-power

14. pine giden kablo bir sütun kaymış, bu yüzden iki zamanlayıcının da gücü yok.
