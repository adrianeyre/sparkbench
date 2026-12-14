<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Adım sekansörü**, sekiz notalı bir deseni birer birer çalar. CLK (saat) pini her yükseğe çıktığında bir sonraki notaya geçer. Sekizinci notadan sonra yeniden başlar.

Üç pini vardır: güç için VCC ve GND ve CLK. Desenin hızı, CLK'ya ne kadar hızlı darbe verdiğinize bağlıdır. Darbe üretici olarak çalışan bir 555 zamanlayıcı, onu saatlemenin ve sabit bir döngü çalmanın iyi bir yoludur.

Adım sekansörleri elektronik müzikte tekrar eden döngüleri, bas hatlarını ve arpejleri, yani bir akorun notalarının art arda çalınmasını çalmak için kullanılır.
