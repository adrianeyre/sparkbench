<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Pico W tarzı kart**, Wi-Fi eklenmiş Pico tarzı karttır. Aynı RP2040 çipine, aynı sırayla aynı 40 pine ve aynı 3,3 V mantığa sahiptir; ayrıca küçük bir metal kutunun altında bir Wi-Fi çipi ve kartın ucuna basılmış anteni vardır.

Kendi LED'i RP2040'a değil Wi-Fi çipine bağlıdır. MicroPython'da onu `Pin("LED")` ile yakarsınız; `Pin(25)` görebileceğiniz hiçbir şey yapmaz. 5 V sinyalleri pinlerinden uzak tutun.

Wi-Fi üzerinden konuşan MicroPython ya da C projeleri için kullanın: algılayıcı okumalarını bir sunucuya göndermek ve başka bir kartta geri okumak. Sparkbench'te ağ, tarayıcınızın içindeki sahte bir ağdır.
