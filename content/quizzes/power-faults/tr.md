## title

Güç arızaları

## summary

Yanlış gerilim veren ya da hiç vermeyen regülatörler ve beslemeler. Hatayı bul.

## question:no-input

Regülatörün LED'i karanlık kalıyor. Hangi kablo yanlış?

## hint:no-input

Regülatörün IN bacağı + rayına bağlı mı?

## explain:no-input

Regülatörün IN bacağına giden kablo hiçbir yere gitmiyor. Regülatöre hiç gerilim ulaşmıyor, bu yüzden ondan hiçbir şey çıkmıyor.

## question:no-output

LED karanlık kalıyor ama besleme sağlam. Hangi parça yanlış?

## hint:no-output

Bir regülatörün üç bacağının da bağlanması gerekir. Hangi bacak tek başına?

## explain:no-output

OUT bacağı kendi satırında, bu yüzden onu LED'e bağlayan hiçbir şey yok. Regülatör çalışıyor ama gerilimi yüke hiç ulaşmıyor.

## question:output-short

LED karanlık kalıyor ve regülatör ısınıyor. Sorun ne?

## hint:output-short

Regülatörün çıkışını doğrudan − rayına bağlayan bir şey var mı?

## explain:output-short

Bu kablo çıkışı doğrudan − rayına bağlıyor. Regülatör kısa devre olmuş ve içinden akım itmeye çalışırken ısınıyor.

## question:cap-backwards

Regülatörün girişindeki büyük kondansatör şişiyor ve bozuluyor. Sorun ne?

## hint:cap-backwards

Elektrolitik kondansatörün uzun bir + bacağı vardır. Hangi yöne bakıyor?

## explain:cap-backwards

Kondansatör ters takılı. Elektrolitik bir kondansatör ters yönde ancak yaklaşık 1 V'a dayanır, bu yüzden zarar görür.

## question:supply-too-low

Bu 7805 5 V vermeliydi ama çıkışı daha düşük ve LED sönük. Hangi parça yanlış?

## hint:supply-too-low

Bir 7805'in girişi en az 7 V olmalı. O ne alıyor?

## explain:supply-too-low

Tezgâh beslemesi 3 V'a ayarlı. Bir 7805 çıkışından yaklaşık 2 V fazlasına ihtiyaç duyar, bu yüzden bundan 5 V'a ulaşamaz. Beslemeyi 9 V ya da daha fazlasına çıkar.

## question:led-too-much

Pildeki LED çakıp sönüyor. Hangi parça yanlış?

## hint:led-too-much

Direncin değerine bak.

## explain:led-too-much

Direnç yalnızca 1 Ω. O zaman 6 V'luk bir pil yuvası LED'den çok fazla akım geçirir ve LED yanar. Yaklaşık 330 Ω doğrudur.
