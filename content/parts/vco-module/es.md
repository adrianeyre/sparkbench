<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **módulo VCO** es un oscilador controlado por tensión: un circuito que hace una nota cuyo tono lo fija una tensión. Con 0 V en su pin CV (tensión de control) toca un do grave. Cada voltio extra hace la nota una octava más aguda.

Tiene tres pines: VCC y GND para la alimentación, y CV para la tensión de control. CV se mantiene en bajo dentro del módulo, así que sin nada conectado toca su nota más grave.

Los VCO son el corazón de muchos sintetizadores. Alimenta CV desde un potenciómetro, un sensor de luz o un secuenciador de pasos para fijar el tono.
