<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Layar sentuh berwarna** ini berukuran 2,4 inci, dengan 240 kali 320 piksel. Layarnya berbicara lewat SPI, seperti TFT yang lebih kecil.

Di atasnya ada panel sentuh bening dengan chip sendiri, XPT2046, pada pin sendiri: T_CLK, T_CS, T_DIN, T_DO, dan T_IRQ. Saat kamu menekan, chip mengukur di mana. T_IRQ menjadi rendah selama ditekan. Di Sparkbench, klik layar saat simulasi berjalan untuk menyentuhnya.

Dipakai untuk tombol, grafik, dan dasbor berwarna.
