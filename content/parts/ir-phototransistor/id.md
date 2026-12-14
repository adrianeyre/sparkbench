<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Fototransistor IR** adalah transistor yang dinyalakan oleh cahaya, bukan oleh kabel basis. Cahaya inframerah yang jatuh padanya membuat arus mengalir dari kolektor ke emitornya: semakin banyak cahaya, semakin banyak arus, sampai menyala penuh. Lensanya yang gelap menahan sebagian besar cahaya biasa, jadi ia terutama melihat inframerah.

Bentuknya seperti LED 5 mm dengan dua kaki. Kaki yang lebih pendek, di sisi yang datar, adalah kolektor (C); yang lebih panjang adalah emitor (E). Pasang resistor dari catu ke kolektor dan emitor ke ground: tegangan kolektor lalu turun saat cahaya bertambah. Bacalah dengan pin analog, atau biarkan ia menyalakan pin digital.

Dipakai untuk mendeteksi sinar LED IR: di gerbang cahaya, penghitung, penerima remote, dan sensor garis.
