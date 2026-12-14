<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Une **carte de type ESP32-CAM** est une carte Wi-Fi ESP32 en 3,3 V avec une petite caméra dessus. Pendant une exécution, tu choisis l'image devant la caméra, et ton programme MicroPython la lit avec le module `camera`, par exemple pour remarquer quand quelque chose change.

Elle a une LED flash blanche très lumineuse sur GPIO 4 et un lecteur de carte microSD. Le lecteur utilise GPIO 2, 4 et 12 à 15, donc ces broches sont occupées quand une carte mémoire est utilisée. Elle n'a pas de prise USB à elle : une vraie se programme avec un adaptateur USB-série sur ses broches U0T et U0R.

Utilise-la pour des projets avec caméra : allumer une lumière quand quelqu'un apparaît, ou envoyer un message par Wi-Fi. Dans Sparkbench, le réseau est un faux réseau à l'intérieur de ton navigateur.
