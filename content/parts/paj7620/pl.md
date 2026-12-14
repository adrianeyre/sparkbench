<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**PAJ7620** to czujnik gestów. Dioda podczerwieni oświetla Twoją dłoń, a maleńka kamera z własnym procesorem ją obserwuje z odległości około 5 do 15 cm. Rozpoznaje dziewięć gestów: w górę, w dół, w lewo, w prawo, do czujnika, od czujnika, kółko zgodnie z ruchem wskazówek zegara, kółko przeciwnie do ruchu wskazówek i machnięcie.

Płytka ma pięć pinów: VCC, GND, SCL, SDA i INT. Dzięki stabilizatorowi działa z 3,3 V albo 5 V. Odpowiada pod adresem I2C 0x73, a INT przechodzi w stan niski za każdym razem, gdy zobaczy gest, więc płytka może zapytać, jaki.

Nadaje się do przełączników bez dotykania, lamp i odtwarzaczy muzyki, którymi sterujesz machnięciem ręki.
