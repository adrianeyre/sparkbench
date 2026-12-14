<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HC595**, mandallı bir kaydırma yazmacıdır: üç pini sekiz çıkışa çeviren 16 pinli bir çip. Ona bir baytı her seferinde bir bit gönderirsiniz. Saat pinindeki (SRCLK) her yükselen kenar veri pinini (SER) içeri kaydırır; mandal pinindeki (RCLK) yükselen bir kenar ise sekiz bitin hepsini aynı anda QA'dan QH'ye çıkışlara kopyalar.

Çıkışların sürmesi için çıkış etkinleştirme (OE) düşük olmalıdır. QH', bitleri ikinci bir 595'e aktarır, böylece onları zincirleyebilirsiniz.

Motor shield'ında dört motorun sekiz yön bitini tutar; bunlar `AFMotor` kütüphanesi tarafından 8, 4 ve 12 numaralı pinler üzerinden ayarlanır.
