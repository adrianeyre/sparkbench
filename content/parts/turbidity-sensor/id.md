<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Sensor kekeruhan** memberi tahu seberapa keruh air. Di dalam probe beningnya, LED inframerah bersinar melintasi celah ke fototransistor: lumpur dan partikel di air menghalangi cahaya, jadi lebih sedikit yang sampai ke seberang.

Tiga Pin-nya adalah OUT, VCC (5 V), dan GND. OUT sekitar 4,2 V di air jernih (0 NTU) dan turun sampai sekitar 2,6 V pada 3000 NTU, mengikuti kurva NTU = −1120,4 V² + 5742,3 V − 4352,9. Sambungkan OUT ke Pin analog. Dengan catu yang lebih rendah, tegangannya ikut turun.

Atur **Kekeruhan air** dalam NTU saat simulasi berjalan: air bilasan mesin cuci piring dan kolam berlumpur terbaca ratusan sampai ribuan.
