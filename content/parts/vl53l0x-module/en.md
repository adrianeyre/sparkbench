<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **VL53L0X** is a laser distance sensor. It sends out a pulse of invisible infrared laser light and times how long the light takes to bounce back: its time of flight. That gives the distance in millimetres, from a few centimetres up to about 2 m, and it does not mind what colour the target is.

It sits on a small board with a six-pin header: VIN, GND, SCL, SDA, GPIO1 and XSHUT. It runs from 3.3 V or 5 V and answers at I2C address 0x29. Hold XSHUT low and it switches off; that is how you give two sensors different addresses: hold one off, change the other's address, then let the first one start. GPIO1 goes low when a reading is ready.

Each reading takes about 33 ms by default; a longer timing budget gives steadier readings. It suits robot obstacle sensing, hand detection and measuring short distances precisely.
