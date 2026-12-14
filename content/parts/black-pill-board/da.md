<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **board i Black Pill-stil** er et hurtigt 3,3 V-board bygget omkring STM32F411, en ARM Cortex-M4-chip, der kører på 100 MHz. Det ligner boardet i Blue Pill-stil, men har et USB-C-stik, mere hukommelse og en brugerknap mærket KEY.

Dets ben er navngivet efter port, f.eks. PA0 og PB7. Ben mærket FT kan tåle 5 V; de andre kan ikke. Dets blå LED på PC13 lyser, når benet er LOW, og dets KEY-knap er forbundet til PA0.

Det kører C eller MicroPython, hvor benene hedder f.eks. "C13" eller "A0".
