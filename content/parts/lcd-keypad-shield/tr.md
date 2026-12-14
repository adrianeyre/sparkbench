<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**LCD tuş takımı shield'ı**, 16x2 karakterli bir LCD'si ve beş düğmesi olan bir Shield'dır: SELECT, LEFT, UP, DOWN ve RIGHT. Uno ya da Mega tarzı bir kartın üstüne takılır, böylece hiç kablo bağlamadan bir ekran ve bir menü tuş takımı elde edersiniz.

LCD 8 (RS), 9 (E) ve 4'ten 7'ye (D4'ten D7'ye) pinleri kullanır, bu yüzden C'de `LiquidCrystal lcd(8, 9, 4, 5, 6, 7);` yazarsınız. Küçük bir trimer kontrastı ayarlar.

Beş düğmenin hepsi tek bir pini, A0'ı paylaşır. Her düğme A0'ı bir direnç zincirinin (direnç merdiveni) farklı bir noktasında toprağa bağlar, bu yüzden her biri farklı bir voltaj verir. `analogRead(A0)` RIGHT için yaklaşık 0, UP için 145, DOWN için 329, LEFT için 505, SELECT için 741 ve hiçbiri için 1023 okur. Programınız sayının hangi aralığa düştüğünü kontrol eder.
