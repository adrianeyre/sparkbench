<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**GP2Y0A21** adalah sensor jarak inframerah. Satu jendela memancarkan sinar inframerah; jendela lain melihat di mana bintik pantulannya jatuh, dan sudutnya memberi tahu seberapa jauh benda itu. Ia mengubahnya menjadi tegangan di Vo: sekitar 0,4 V pada 80 cm, naik ke sekitar 2,3 V pada 10 cm dan ke puncaknya sekitar 3,1 V pada 7 cm.

Kurvanya bukan garis lurus: tegangan kira-kira mengikuti satu per jarak, jadi papan mengubahnya kembali ke sentimeter dengan rumus atau tabel. Rentang ukurnya 10 sampai 80 cm. Lebih dekat dari sekitar 7 cm, tegangan turun lagi, jadi benda yang sangat dekat terbaca seolah lebih jauh. Jauhkan benda dari rentang itu, atau pasang sensor agak mundur dari tepi robotmu.

Ia punya tiga pin, Vo, GND, dan VCC, dan bekerja dari sekitar 5 V. Baca Vo dengan analogRead. Cocok untuk mendeteksi rintangan pada robot, mengikuti dinding, dan keran otomatis.
