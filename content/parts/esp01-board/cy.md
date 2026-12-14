<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Bwrdd bach iawn sydd fawr mwy na sglodyn Wi-Fi ESP8266, ei gof fflach ac antena wedi'i argraffu mewn copr yw **modiwl arddull ESP-01**. Mae'n gweithio ar 3.3 V ac mae ganddo ddim ond wyth pin mewn dwy res: 3.3 V, GND, RST, CH_PD, TX, RX, GPIO 0 a GPIO 2.

Nid oes ganddo soced USB, rheolydd foltedd na chylched ailosod ei hun. Gwifrwch CH_PD (galluogi'r sglodyn) i 3.3 V, neu ni fydd byth yn cychwyn, a pheidiwch byth â rhoi 5 V iddo. Mae ei LED glas ar y pin TX ac mae'n goleuo pan fydd y pin hwnnw'n LOW. Nid yw dwy res o binnau mor agos at ei gilydd yn ffitio bwrdd bara, felly mae'n eistedd ar y Fainc ac rydych chi'n gwifro pob pin.

Defnyddiwch ef i ychwanegu Wi-Fi at declyn bach: botwm ar GPIO 0 neu LED ar GPIO 2 sy'n adrodd i'r rhwydwaith, wedi'i raglennu mewn C. Yn Sparkbench mae'r rhwydwaith yn un esgus y tu mewn i'ch porwr.
