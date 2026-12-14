<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Motor gearbox N20 dengan encoder** adalah motor DC mungil dengan kotak roda gigi dan sensor yang menghitung seberapa jauh ia berputar. Magnet pada motor melewati dua sensor Hall, menghasilkan pulsa pada kanal A dan B: 3 setiap putaran motor, 300 setiap putaran poros keluaran.

Menghitung pulsa memberitahumu seberapa jauh roda berputar, dan membandingkan A dengan B memberitahu arahnya. Motornya sendiri butuh driver seperti TB6612FNG.

Dipakai untuk roda robot yang harus menempuh jarak yang tepat.
