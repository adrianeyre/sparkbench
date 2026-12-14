## title

Envía la lectura de un mando desde un ESP32-S3

## summary

Una placa estilo ESP32-S3 puede conectarse a una red Wi-Fi. Conecta un mando al pin IO4 y la placa envía su lectura a un servidor de mentira.

## complete

Tu placa se unió al Wi-Fi de mentira y envió la lectura del mando. El mando es un divisor de tensión: su pata central da una tensión entre 0 V y 3,3 V, y el ADC de la placa la convierte en un número. El LED RGB de la placa se pone verde cuando un POST funciona. Nada sale de tu navegador.

## step:add-knob

La **placa estilo ESP32-S3** está en el banco con su programa cargado. Añade un **potenciómetro** (un mando). Una pata exterior va al pin **3V3** de la placa y la otra a su pin **GND**. Su pata central va al pin **IO4**. Pulsa **Pista** para ver dónde.

## step:run

Pulsa **Ejecutar** y abre el **Monitor de red**. Espera unos segundos. Cada POST lleva la lectura del mando.

## tip:run

Pulsa **Ejecutar**, luego abre el **Monitor de red** y espera unos segundos.

## hint:needs-knob

Arrastra un **potenciómetro** desde el cajón **Piezas**.

## hint:knob-not-on-io4

La pata central del mando debe compartir columna con el pin **IO4** de la placa.

## hint:knob-not-on-3v3

Una pata exterior del mando debe compartir columna con el pin **3V3** de la placa.

## hint:knob-not-on-gnd

La otra pata exterior debe compartir columna con el pin **GND** de la placa.

## hint:no-post

Pulsa **Ejecutar** y espera unos segundos. La placa tiene que conectarse primero al Wi-Fi.

## deeper:adc-reading

El ESP32-S3 tiene un ADC de 12 bits, así que lee de 0 a 4095. Con el mando en el centro, IO4 está a unos 1,65 V, así que la lectura es aproximadamente la mitad de 4095. Gira el mando y el siguiente POST muestra un número nuevo.
