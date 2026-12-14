<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **LM35** is a temperature sensor in a three-legged TO-92 package. Its output, **VOUT**, is **10 mV for each degree Celsius**: 0.25 V at 25 °C and 1 V at 100 °C. No calibration and no library: read it with `analogRead` and multiply.

With the flat face toward you the legs are **+VS**, **VOUT** and **GND**. It runs from 4 to 30 V and draws only about 60 µA, so it barely warms itself. Wired this simple way it reads from about 2 °C up to 150 °C.

On a 5 V board each step of a 10-bit ADC is about 0.5 °C.
