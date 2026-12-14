<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

An **optical fingerprint reader** photographs a finger through a glass prism and turns the ridges into a template it can match. It stores up to 127 templates in its own memory and talks to a board over serial at 57600 baud, in the packets the Adafruit Fingerprint library sends.

Its wires are V+ (3.6–6 V), TX, RX, GND, WAKEUP and 3.3VT. Cross the serial lines: the board's TX to the reader's RX, and the reader's TX to the board's RX. WAKEUP goes high while a finger is on the glass. In this simulator its memory starts with two fingers enrolled: A as #1 and B as #2.

Choose the **Finger on the glass** during a Run: no finger, A, B, or C, a stranger until a Program enrolls it by reading it twice and storing the model.
