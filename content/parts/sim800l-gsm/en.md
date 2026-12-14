<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **SIM800L** is a small 2G mobile phone on a board. A Program sends it **AT commands** over serial (for example `AT+CMGS` to send a text) and it can send and read **texts**, make **calls** and use **GPRS** for web requests. Here texts and calls go to the **pretend phone**, and web requests to the **Pretend network**; no real network is ever used.

Power is the hard part. VCC needs **3.4–4.4 V**, such as a Li-ion cell or a buck converter, and must give **2 A bursts** each time it transmits. A board's 3.3 V pin can't, so the voltage dips and the module **browns out** and restarts. **5 V damages it.** Put a big capacitor (about 1000 µF) across VCC and GND to help with the bursts.

Its RXD and TXD are **2.8 V** logic: a 3.3 V board's Pins suit it; from a 5 V board, bring TX down with a divider. Use the **Mobile signal** Stimulus to weaken the signal; at 0 it can't find the network. It suits alarms that text you, remote switches and trackers far from Wi-Fi.
