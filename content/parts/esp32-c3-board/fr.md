<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Une **carte de type ESP32-C3** est une minuscule carte en 3,3 V construite autour de la puce ESP32-C3. Contrairement à l'ESP32 plus grand, elle a un seul cœur de processeur RISC-V, le Wi-Fi et le Bluetooth LE, et son propre USB, avec une petite antenne en céramique à un bout.

Elle a 13 broches GPIO, et les GPIO 0 à 4 peuvent lire des tensions analogiques. Le bouton BOOT est relié à GPIO 9, donc ton programme peut le lire comme un bouton (appuyé, c'est LOW). Sa LED bleue est sur GPIO 8 et s'allume quand cette broche est LOW. Garde les signaux 5 V loin de ses broches.

Utilise-la, en C ou en MicroPython, pour de petits appareils Wi-Fi comme un bouton de sonnette qui envoie un message sur le réseau. Dans Sparkbench, le réseau est un faux réseau à l'intérieur de ton navigateur.
