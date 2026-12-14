<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**IRLZ44N** adalah MOSFET kanal-N besar untuk beban berat. Ia adalah komponen logic-level. Artinya 5 V dari Pin papan menyalakannya penuh. Saat menyala, hambatannya sangat rendah, jadi ia bisa membawa banyak ampere dan tetap dingin.

Ia datang dalam badan TO-220 dengan tab logam. Dengan tulisan menghadapmu dan kaki di bawah, kakinya adalah gate, drain, dan source. Tab logamnya tersambung ke drain.

Pakai untuk menyalakan motor, strip LED, dan pemanas. Pasang di sisi bawah: source ke ground, dan beban di antara drain dan +. Tambahkan resistor 10 kΩ dari gate ke source, dan resistor kecil di antara Pin papan dan gate.

Motor atau kumparan relai juga butuh dioda di antara kakinya, untuk menangkap lonjakan saat ia mati.
