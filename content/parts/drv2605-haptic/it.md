<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **DRV2605** è un chip che fa vibrare un piccolo motore a vibrazione in modi diversi. Ha 123 effetti già pronti, come clic, ronzii e impulsi lenti.

Parla via I2C all'indirizzo 0x5A. Collega SDA e SCL ai pin I2C della scheda, con le resistenze di pull-up.

Scegli gli effetti per numero, caricali nella sua sequenza e manda GO. Il motore su M+ e M− li riproduce.

Usa la libreria Adafruit_DRV2605 in C, o adafruit_drv2605 in Python.
