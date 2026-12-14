<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Black Pill tarzı kart**, 100 MHz'de çalışan bir ARM Cortex-M4 çipi olan STM32F411 çevresinde yapılmış hızlı bir 3.3 V kartıdır. Blue Pill tarzı karta benzer, ama USB-C soketi, daha çok belleği ve KEY yazan bir kullanıcı düğmesi vardır.

Pinleri PA0 ve PB7 gibi port adlarıyla adlandırılır. FT işaretli pinler 5 V alabilir; diğerleri alamaz. PC13'teki mavi LED'i pin LOW olduğunda yanar ve KEY düğmesi PA0'a bağlıdır.

C ya da MicroPython çalıştırır; MicroPython'da pinler "C13" ya da "A0" gibi adlandırılır.
