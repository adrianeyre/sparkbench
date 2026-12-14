<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Modul IRF520** adalah MOSFET di papan kecil. Ia menyalakan motor, lampu, atau strip LED.

Sambungkan SIG ke Pin papan dan GND ke GND. Sambungkan catu dayamu ke VIN dan GND, dan bebannya ke V+ dan V−.

IRF520 butuh sekitar 5 V pada SIG untuk menyala penuh. Dari papan 3,3 V ia hampir tidak menyala: hanya beberapa miliampere yang mengalir dan motornya nyaris tidak bergerak. Untuk papan 3,3 V, pakai MOSFET logic-level saja.

LED-nya menunjukkan kapan SIG menyala.
