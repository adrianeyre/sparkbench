<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TXS0108** nivåomformeren kobler sammen to logikkspenninger på åtte linjer samtidig, i begge retninger, uten retningspinne. A-siden går på den laveste spenningen, fra 1,2 til 3,6 V på VA; B-siden på den høyeste, fra 1,65 til 5,5 V på VB. En høy på A1 kommer ut som en høy med VB-spenning på B1, og en 5 V høy på B1 kommer ut på A1 med høyst VA.

Den sitter på et lite kort med to rader: VA, A1 til A8 og OE på den ene, VB, B1 til B8 og GND på den andre. OE må være høy (bind den til VA) for at kanalene skal virke; er den lav, flyter begge sider. VA må alltid være den laveste forsyningen.

Hver kanal slipper signaler gjennom en bryter med svake pull-up-motstander, så den passer til logiske innganger, som utgangen på en 5 V-sensor inn på et 3,3 V-kort, men ikke til LED-er eller andre laster som trenger strøm.
