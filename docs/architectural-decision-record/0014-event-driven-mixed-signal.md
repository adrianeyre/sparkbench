# Digital blocks are event-driven and coupled to the analog solver at thresholds

Logic gates, counters and microcontroller pins run on events, not as analog circuits. Their inputs read the net voltage against logic thresholds, with hysteresis. Their outputs drive the analog side as a voltage source with output resistance. Every change of a digital output forces an analog time step. Analog solving, digital events and the microcontroller interpreter all run in the same worker on one simulated clock, so their ordering is always well defined.
