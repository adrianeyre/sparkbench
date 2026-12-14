<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Sensor TDS** mengukur total padatan terlarut: seberapa banyak garam, mineral, dan zat lain yang larut dalam air, dalam bagian per juta (ppm). Air keran sering 100–300 ppm, air hujan mendekati 0.

Probe dua pin dimasukkan ke dalam air dan kabelnya dicolokkan ke papan kecil dengan tiga Pin: A (sinyal), + (3,3–5,5 V), dan −. A naik dari 0 V sampai sekitar 2,3 V untuk 0 sampai 1000 ppm, mengikuti kurva pangkat tiga milik papan: ppm = (133,42 V³ − 255,86 V² + 857,39 V) × 0,5. Air hangat menghantarkan listrik lebih baik, jadi bacaannya naik sekitar 2 % untuk setiap °C di atas 25 °C; Program mengoreksinya dengan membagi tegangan dengan 1 + 0,02 × (suhu − 25).

Atur **Padatan terlarut (TDS)** dan **Suhu** air saat simulasi berjalan.
