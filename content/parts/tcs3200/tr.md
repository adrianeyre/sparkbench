<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TCS3200**, OUT pininde kare dalgayla yanıt veren bir renk sensörüdür. Seçilen filtreden geçen ışık ne kadar parlaksa frekans o kadar yüksek olur. Bir kart onu `pulseIn` ile ölçer ve bir osiloskopta izleyebilirsiniz.

S2 ve S3 pinleri filtreyi seçer: kırmızı için ikisi düşük, mavi için düşük ve yüksek, şeffaf (filtresiz) için yüksek ve düşük, yeşil için ikisi yüksek. S0 ve S1 pinleri frekansı ölçekler: ikisi düşükken çıkış kapanır, sonra tam hızın %2'si, %20'si ya da %100'ü. OE düşükken çıkış açılır.

Ortasında sensör çipi ve çevresinde önündekini aydınlatan dört beyaz LED olan kare bir kartın üzerindedir. Renk ayıklama makineleri ve renkleri ayırt eden çizgi izleyiciler için uygundur.
