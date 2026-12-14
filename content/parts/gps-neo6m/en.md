<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **NEO-6M GPS module** works out where it is from the signals of satellites overhead. Once a second it sends what it knows as lines of text called NMEA sentences over serial at 9600 baud: the time, the date, the latitude and longitude, and how many satellites it can see. Each sentence starts with `$` and ends with a checksum, for example `$GPRMC,093000.00,A,5130.04200,N,…`.

It sits on a small board with a square tan patch antenna, which must face the sky. Wire its TX to the board's RX (and its RX to the board's TX if you want to send it settings), and join the grounds. A library such as TinyGPS++ in C or micropyGPS in Python reads the sentences for you.

In the simulator you choose where it is with the **Latitude** and **Longitude** Stimuli, and how many satellites it can see. Until **Satellite fix** is on (and it sees at least three), it sends the time but no location, as a real one does indoors.

It suits trackers, maps, speedometers and clocks that set themselves from the satellites.
