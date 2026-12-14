<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Sensor reflektif** berisi LED inframerah dan fototransistor berdampingan dalam satu blok hitam, keduanya menghadap ke arah yang sama. Cahaya LED hanya mencapai transistor dengan memantul dari sesuatu di depannya. Permukaan putih beberapa milimeter jauhnya memantulkan banyak cahaya; yang hitam, atau yang jauh, memantulkan sangat sedikit.

Ia punya empat kaki: anoda (A) dan katoda (K) LED, dan kolektor (C) dan emitor (E) transistor. Ia tidak punya resistor sendiri. Pasang resistor seri dengan LED (sekitar 220 Ω pada 5 V), dan resistor pull-up dari catu ke kolektor. Tegangan kolektor lalu rendah di atas permukaan putih dan tinggi di atas yang hitam. Ia bekerja paling baik sekitar 2 sampai 3 mm dari permukaan.

Ia sensor di dalam kebanyakan modul pelacak garis, dan dipakai untuk mengikuti garis, menghitung tanda pada roda, dan mendeteksi kertas di printer.
