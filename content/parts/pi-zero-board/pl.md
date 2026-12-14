<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Płytka typu Pi Zero** to maleńki komputer jednopłytkowy: cały komputer, z Wi-Fi, na płytce wielkości listka gumy do żucia. Ma to samo 40-pinowe złącze co płytka typu Pi, z pinami GPIO 3,3 V numerowanymi według numerów BCM.

Po krótkim starcie uruchamia jeden Program w Pythonie, trochę wolniej niż większa płytka typu Pi. Steruj diodami LED, przyciskami i silnikami przez `gpiozero`, a do sieci sięgaj przez `requests`. Nie ma wejść analogowych, a jej piny nigdy nie mogą dostać 5 V.

Leży na Stanowisku obok płytki stykowej. W Sparkbench sieć jest udawana, wewnątrz Twojej przeglądarki.
