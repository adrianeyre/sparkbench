<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**CD4051**, bir analog çoklayıcıdır (multiplexer): sekiz konumlu elektronik bir döner anahtar. Üç adres hattı, A, B ve C, 0'dan 7'ye kadar kanallardan birini seçer ve onu COM'a bağlar. Sinyaller iki yönde de geçer, bu yüzden tek bir analog pini sekiz düğme ya da sensör arasında paylaştırabilir ya da tek bir sinyali sekiz yerden birine gönderebilir.

VDD ile VSS arasında 3 ile 18 V'ta çalışan 16 pinli bir çiptir. INH yüksekken her anahtar kapanır. VEE, bir sinyalin ulaşabileceği en düşük gerilimdir; 0 V ile VDD arasındaki sinyaller için onu VSS'e bağla. Her anahtar açıkken yaklaşık yüz ohm'dur, bu yüzden gerilimler ve küçük akımlar için uygundur, motorlar ya da parlak lambalar için değil.

Bir kanalı okumak için A, B ve C'yi onun ikili numarasına ayarla, anahtar için bir an bekle, sonra COM'u oku.
