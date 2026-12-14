<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Shield LCD keypad** adalah Shield dengan LCD karakter 16x2 dan lima tombol: SELECT, LEFT, UP, DOWN, dan RIGHT. Ia ditumpuk di atas papan ala Uno atau Mega, jadi kamu mendapat layar dan keypad menu tanpa kabel sama sekali.

LCD-nya memakai pin 8 (RS), 9 (E), dan 4 sampai 7 (D4 sampai D7), jadi di C kamu menulis `LiquidCrystal lcd(8, 9, 4, 5, 6, 7);`. Trimmer kecil mengatur kontrasnya.

Kelima tombol berbagi satu pin, A0. Setiap tombol menyambungkan A0 ke ground di titik yang berbeda pada rantai resistor (tangga resistor), jadi masing-masing memberi tegangan yang berbeda. `analogRead(A0)` membaca sekitar 0 untuk RIGHT, 145 untuk UP, 329 untuk DOWN, 505 untuk LEFT, 741 untuk SELECT, dan 1023 jika tidak ada. Program-mu memeriksa angka itu masuk ke rentang yang mana.
