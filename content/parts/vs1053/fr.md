<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **VS1053** est un décodeur MP3 sur une puce. Il prend les octets d'un fichier MP3 (ou WAV, Ogg ou MIDI), les retransforme en musique et les joue sur sa prise casque, donc la carte n'a qu'à lui faire passer le fichier. Ce module a aussi un lecteur de **carte microSD**, donc les fichiers sont sur la carte mémoire. Sur l'établi, la carte mémoire contient quatre pistes, de track001.mp3 à track004.mp3 : un ding-dong, un message parlé, le carillon de Westminster et un air.

Il parle à une carte en SPI, avec trois broches de sélection de puce : **XCS** pour ses registres de commande (volume, mode, état), **XDCS** pour les données de musique, et **SDCS** pour la carte mémoire. **DREQ** passe à HIGH quand il est prêt pour plus de données, et **XRST** à LOW le réinitialise. Le connecteur a VCC, GND, SCK, MISO, MOSI, XCS, XDCS, SDCS, DREQ et XRST, et il fonctionne de 3,3 à 5 V.

Il convient aux lecteurs de musique, aux sonnettes qui parlent et aux effets sonores. Un programme utilise la bibliothèque **Adafruit_VS1053** en C ou le pilote **vs1053_syn** en MicroPython : démarre-le, règle le volume et joue un fichier par son nom.
