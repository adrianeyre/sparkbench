<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **W5500 module** gives a board wired **Ethernet**. The W5500 chip does the hard network work itself; the board talks to it over **SPI** (SCK, MOSI, MISO and the chip select **SCS**), so each module on the bus needs its own CS Pin. Here its cable joins the **Pretend network**, where a Program can ask for an address and send web requests that never leave your browser.

The chip runs on **3.3 V**: power it from the **3.3V** pin, or from **5V**, which its own regulator brings down. Never put 5 V on the 3.3V pin. Its signal pins are happy with a 5 V board. It draws about 100 mA, more than many parts.

Use the **Ethernet cable plugged in** Stimulus to pull the cable out: the link goes down and requests fail. It suits weather stations, data loggers and home controllers plugged into a router.
