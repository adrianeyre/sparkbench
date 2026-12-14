<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**CD4026**, bir 7 segment ekranı kendi başına süren onluk bir sayıcıdır. a–g çıkışlarını ortak katotlu bir ekrana bağlayın.

CLK her düşükten yükseğe gittiğinde bir sayar ve yeni rakamı gösterir. 9'dan sonra yeniden 0 gösterir.

Ekranın yanması için DEI yüksek olmalıdır. CO, 9'dan 0'a geçerken yükseğe gider, bu yüzden bir sonraki rakamın çipine saat verebilir. RST yüksek olunca onu 0'a ayarlar.

3 V ile 15 V arasında çalışan bir CMOS çiptir. Çıkışları zayıftır, bu yüzden ona bağlı bir ekran sönüktür ama direnç gerektirmez.
