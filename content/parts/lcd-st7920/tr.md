<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Grafik LCD**, arkadan aydınlatmalı parlak bir panelde 128'e 64 koyu piksel gösterir. ST7920 denetleyicisi sekiz paralel veri kablosuyla ya da yalnızca üç kabloyla seri olarak konuşabilir.

Seri mod için **PSB**'yi 0 V'a bağlayın. O zaman **RS** çip seçimi olur (dinlemek için yüksek), **R/W** veriyi taşır ve **E** saattir. PSB açık bırakılırsa kartın pull-up'ı ekranı paralel modda tutar ve ekran seri kabloları görmezden gelir.

VDD ve VSS üzerinden 5 V ile besleyin, arka ışığı da BLA (+) ve BLK (−) üzerinden yakın. U8g2 kütüphanesi bellekteki bir resme çizer, sonra hepsini birden gönderir.

Menüler, grafikler ve büyük, okunaklı yazılar için kullanılır.
