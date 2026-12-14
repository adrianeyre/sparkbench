<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**CD4017** onluk bir sayıcıdır. Q0–Q9 olmak üzere on çıkışı vardır ve bir seferde yalnızca biri yüksektir.

CLK her düşükten yükseğe gittiğinde yüksek çıkış bir ilerler. Q9'dan sonra Q0'a geri döner. Her çıkışa bir LED koyun, ışık sıra boyunca koşar. Bu bir LED kovalayıcıdır.

Durdurmak için CLK INH'i yüksek tutun. RST'deki bir yüksek onu Q0'a geri gönderir. Q5'i RST'ye bağlarsanız yalnızca 4'e kadar sayar. CO, 0'dan 4'e kadarki sayımlarda yüksektir, bu yüzden ikinci bir çipe saat verebilir.

Bir CMOS çiptir. 3 V ile 15 V arasında çalışır ve yavaştır, yaklaşık 300 ns. Kullanmadığınız girişleri +'ya ya da −'ye bağlayın.
