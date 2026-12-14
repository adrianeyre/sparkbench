<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MAX232**, bir kartın eski bir RS-232 seri portuyla konuşmasını sağlayan bir çiptir. Bir kartın seri hattı 0 V ve 5 V'tur. Bir RS-232 hattı yaklaşık −8 V'tan +8 V'a salınır ve terstir: boştayken −8 V'tur.

Çip bu yüksek gerilimleri 5 V'tan üretir. Yük pompası olarak dört 1 µF kondansatör kullanır. Onları C1+ ve C1−, C2+ ve C2−, V+ ve V− üzerine koyun.

T1IN kartın TX'ini alır, T1OUT da onu RS-232 olarak dışarı gönderir. R1IN bir RS-232 hattını alır, R1OUT da onu kartın RX'ine verir.

Sırt sırta iki MAX232 çipi, iki kartın uzun bir kablo üzerinden konuşmasını sağlar.
