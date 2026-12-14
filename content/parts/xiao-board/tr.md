<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**XIAO tarzı kart**, bir ARM çipi olan SAMD21 çevresinde yapılmış, başparmak büyüklüğünde bir 3.3 V kartıdır. İki kenarı boyunca D0'dan D10'a 11 pini vardır; yarım delikleri sayesinde başka bir kartın üzerine düz olarak da lehimlenebilir.

A0 (D0) pini bir **DAC**'tır: üzerinde analogWrite, 0 ile 3.3 V arasında gerçek bir voltaj verir. Diğer her pin analog voltaj okuyabilir ve çoğu PWM yapabilir.

C ya da MicroPython çalıştırır; MicroPython'da pinler A0_D0'dan A10_D10'a kadar adlandırılır. Sarı kullanıcı LED'i pini LOW olduğunda yanar. Pinleri yalnızca 3.3 V alır.
