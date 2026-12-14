<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TMC2208** adalah driver stepper yang hampir tanpa suara. Ia muat di soket StepStick yang sama dengan A4988.

VIO menerima 3,3 V atau 5 V dari papan. VM menerima catu daya motor, sampai 36 V. EN rendah menyalakannya.

Setiap pulsa pada STEP menggerakkan motor satu microstep. DIR menentukan arah putarannya.

MS1 dan MS2 memilih 8, 2, 4, atau 16 microstep untuk setiap langkah. Dengan keduanya rendah, ia memakai 8.
