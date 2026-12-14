<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Optik parmak izi okuyucu**, bir parmağın fotoğrafını cam bir prizmanın içinden çeker ve çizgileri eşleştirebileceği bir şablona dönüştürür. Kendi belleğinde 127'ye kadar şablon saklar ve bir kartla 57600 baud'da seri üzerinden, Adafruit Fingerprint kütüphanesinin gönderdiği paketlerle konuşur.

Kabloları V+ (3.6–6 V), TX, RX, GND, WAKEUP ve 3.3VT'dir. Seri hatları çaprazlayın: kartın TX'i okuyucunun RX'ine, okuyucunun TX'i kartın RX'ine. Camın üzerinde bir parmak varken WAKEUP yüksek olur. Bu simülatörde belleği iki kayıtlı parmakla başlar: #1 olarak A ve #2 olarak B.

Çalıştır sırasında **Camdaki parmak**'ı seçin: parmak yok, A, B ya da C; C, bir Program onu iki kez okuyup modeli saklayarak kaydedene kadar bir yabancıdır.
