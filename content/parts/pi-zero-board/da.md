<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **board i Pi Zero-stil** er en lillebitte enkeltkortcomputer: en hel computer, med Wi-Fi, på et print på størrelse med et stykke tyggegummi. Det har den samme liste med 40 ben som den Pi-lignende enkeltkortcomputer, med 3,3 V-GPIO-ben nummereret efter deres BCM-numre.

Det kører ét Python-program efter en kort opstart, som er lidt langsommere end på den større Pi-lignende computer. Styr LED'er, knapper og motorer med `gpiozero`, og nå netværket med `requests`. Det har ingen analoge indgange, og dets ben må aldrig få 5 V.

Det ligger på Værkbænken ved siden af fumlebrættet. I Sparkbench er netværket et foregivet netværk inde i din browser.
