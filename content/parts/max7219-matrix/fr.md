<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Cette **matrice de LED** a 64 LED rouges dans un carré de 8 sur 8. Une puce MAX7219 sur la carte les allume, une rangée à la fois, plus vite que l'œil ne peut le voir.

Elle parle en SPI sur DIN, CLK et CS. Sa broche DOUT passe les données au module suivant, donc tu peux en chaîner quatre ou plus en ligne. Les modules chaînés peuvent faire défiler un message de l'un à l'autre.

On l'utilise pour des panneaux défilants, des icônes et de simples jeux.
