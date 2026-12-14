<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Bu **RGB LED halkası**, bir daire içinde 12 renkli LED'e sahiptir. Her LED'in içinde minik bir çip vardır (WS2812B tarzı), bu yüzden her LED'i kendi rengine ayarlayabilirsiniz.

Kart tüm renkleri tek bir veri kablosundan DIN'e gönderir. Her LED kendi rengini tutar ve gerisini DOUT üzerinden iletir, böylece halkalar ve şeritler zincirlenebilir.

Her LED tam beyazda 60 mA'e kadar çeker. Veri kablosundaki küçük bir direnç (300 ile 500 Ω) ve güç hattı üzerindeki büyük bir kondansatör güvenilir çalışmasına yardım eder. 5 V ile çalışır.
