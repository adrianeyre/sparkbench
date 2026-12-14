<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Döner enkoder**, sınırsız, durmadan dönen bir düğmedir. Dönerken tıklar. Her tık bir **çentik**tir.

İçinde iki anahtar kontağı vardır. Bir tık çevirdiğinizde CLK ve DT pinleri düşüğe gider ve yüksekliğe geri döner, biri diğerinden hemen önce. Hangisinin önce değiştiği Program'a düğmeyi hangi yöne çevirdiğinizi söyler. Buna **kuadratür** sinyali denir. Kartın CLK ve DT üzerinde 10 kΩ pull-up dirençleri vardır, bu yüzden + ve GND'yi de bağlayın.

Düğmeye basın, SW pini GND'ye bağlanır. SW'nin pull-up'ı yoktur, bu yüzden INPUT_PULLUP kullanın.

Tezgâh'ta bir Çalıştır sırasında düğmeyi sürükleyin ya da üzerinde kaydırın; her seferinde bir tık döner. Encoder kütüphanesi her tık için dört adım sayar.
