<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**CD4040**, 12 kademeli bir ikili sayıcıdır. CLK her yüksekten düşüğe gittiğinde sayar.

Q1 her sayımda, Q2 her ikinci sayımda, Q3 her dördüncüde değişir ve bu Q12'ye kadar böyle gider. Q1–Q12'yi ikili bir sayı olarak okuyun, 4095'e kadar sayımı elde edersiniz.

Her çıkış bir öncekinin yarı hızındadır, bu yüzden bir saati yavaşlatmak için de kullanılabilir: Q4, saat ÷ 16'dır.

RST'deki bir yüksek onu 0'a geri ayarlar. 3 V ile 15 V arasında çalışan bir CMOS çiptir. Kullanmadığınız girişleri −'ye bağlayın.
