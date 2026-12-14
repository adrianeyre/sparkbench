<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MH-Z19** mengukur karbon dioksida (CO₂) dengan cahaya inframerah (NDIR): CO₂ menyerap satu warna inframerah, jadi makin sedikit cahaya itu yang menyeberangi ruang berwarna emasnya, makin banyak CO₂-nya. Ia membaca 400 sampai 5000 ppm. Udara segar di luar sekitar 420 ppm; kelas yang pengap bisa melewati 1500.

Ia menjawab perintah 9 byte lewat serial pada 9600 baud (level 3,3 V, jadi ia bekerja dengan papan 5 V dan 3,3 V) dan juga memberi kadarnya lewat PWM: tinggi selama 2 ms ditambah 1 ms untuk setiap 5 ppm dari setiap siklus 1004 ms, dibaca dengan pulseIn. Ia butuh 5 V dan memanaskan diri sekitar satu menit, dan selama itu membaca 400 ppm. Menahan HD rendah selama 7 detik menetapkan kadar saat ini sebagai 400 ppm.

Cocok untuk pengukur CO₂ yang memberi tahu ruangan kapan harus membuka jendela.
