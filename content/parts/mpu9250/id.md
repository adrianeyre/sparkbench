<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MPU9250** adalah sensor gerak sembilan sumbu: akselerometer tiga sumbu (kemiringan dan guncangan), giroskop tiga sumbu (seberapa cepat ia berputar), dan kompas tiga sumbu (AK8963 di dalam kemasan yang sama), semuanya dalam satu chip.

Papan GY-9250 punya sepuluh pin: VCC, GND, SCL, SDA, EDA, ECL, AD0, INT, NCS, dan FSYNC. Regulatornya membuatnya bisa bekerja dari 3 V sampai 5 V. Ia menjawab di alamat I2C 0x68, atau 0x69 dengan AD0 tinggi. Kompasnya menjawab di 0x0C setelah papan menyalakan bypass chip, seperti yang dilakukan library. NCS ditarik tinggi untuk I2C.

Cocok untuk drone, robot penyeimbang, dan kompas yang tetap bekerja saat dimiringkan. Pada robot di Arena, ia merasakan kemiringan, putaran, dan arah hadap robot yang sebenarnya.
