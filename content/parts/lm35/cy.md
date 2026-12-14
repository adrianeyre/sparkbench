<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Synhwyrydd tymheredd mewn pecyn TO-92 tair coes yw'r **LM35**. Ei allbwn, **VOUT**, yw **10 mV am bob gradd Celsius**: 0.25 V ar 25 °C ac 1 V ar 100 °C. Dim graddnodi a dim llyfrgell: darllenwch ef gydag `analogRead` a lluoswch.

Gyda'r wyneb fflat tuag atoch, y coesau yw **+VS**, **VOUT** a **GND**. Mae'n rhedeg o 4 i 30 V ac yn tynnu tua 60 µA yn unig, felly prin y mae'n cynhesu ei hun. Wedi'i weirio'n syml fel hyn mae'n darllen o tua 2 °C hyd at 150 °C.

Ar fwrdd 5 V mae pob cam o ADC 10-did tua 0.5 °C.
