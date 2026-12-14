<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Bu **LED matrisi**, 8'e 8'lik bir karede 64 kırmızı LED'e sahiptir. Karttaki bir MAX7219 çipi onları, gözün göremeyeceği kadar hızlı, her seferinde bir satır olarak yakar.

SPI üzerinden DIN, CLK ve CS ile konuşur. DOUT pini veriyi bir sonraki modüle iletir, böylece dört ya da daha fazlasını bir hat halinde zincirleyebilirsiniz. Zincirlenmiş modüller bir mesajı birinden diğerine kaydırabilir.

Kayan tabelalar, simgeler ve basit oyunlar için kullanılır.
