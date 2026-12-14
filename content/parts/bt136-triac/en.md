<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **BT136** is a TRIAC. It is like two SCRs back to back, so it can switch current both ways. That makes it a switch for AC.

A pulse on the gate turns it on. It stays on until the current passes zero, which AC does twice every cycle. Then it turns off by itself.

It comes in a TO-220 body with a metal tab. With the writing towards you and the legs down, the legs are main terminal 1 (T1), main terminal 2 (T2) and gate (G). The tab is joined to T2.

It is used in lamp dimmers and motor speed controls. A DIAC or an opto-TRIAC fires it part way through each half-cycle. The later it fires, the dimmer the lamp. On the Bench this is all a simulation. Never work on real mains.
