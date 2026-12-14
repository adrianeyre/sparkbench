<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Uma **placa estilo Pico W** é a placa estilo Pico com Wi-Fi acrescentado. Tem o mesmo chip RP2040, os mesmos 40 pinos na mesma ordem e a mesma lógica de 3,3 V, mais um chip de Wi-Fi sob uma pequena lata de metal, com a antena impressa na ponta da placa.

O LED dela é ligado ao chip de Wi-Fi, não ao RP2040. No MicroPython você o acende com `Pin("LED")`; `Pin(25)` não faz nada que se veja. Mantenha sinais de 5 V longe dos pinos dela.

Use em projetos de MicroPython ou C que conversam por Wi-Fi: enviar leituras de sensores a um servidor e lê-las de volta noutra placa. No Sparkbench a rede é de faz de conta, dentro do seu navegador.
