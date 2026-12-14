---
status: accepted
---

# UART and I2C are simulated message by message, not bit by bit

Board-to-board serial, the OLED screen and the DHT sensors need UART and I2C. Simulating every bit edge would put events at 100 kHz and more on the solver's queue and slow every Run that uses a bus. Instead, a bus carries whole messages (a serial byte stream, an I2C transaction to an address). A message gets through only if the electrical conditions are right when it is sent: both ends on the same Net as they should be, a common ground, voltage levels each end can read, and pull-ups present on I2C. Otherwise it is lost, and the reason is given as a Diagnosis or a Fault, for example TX joined to TX, SDA and SCL swapped, a missing pull-up or the wrong I2C address. SPI is left out until a Component needs it.

## Consequences

- The oscilloscope cannot show the real bit pattern on a bus line. Showing an idealised waveform drawn from the messages is a possible later addition.
- Timing faults that depend on single bits (a baud rate slightly off, clock stretching) are out of reach, though a plainly mismatched baud rate is detected.

## How it is built (#171, #172, #174)

- Each Run has one bus hub (`src/sim/bus.ts`), made by the digital engine and gone at Reset. Boards and devices register with it by their Nets (the solver's Node names), never by Holes.
- **UART.** A board's serial port sends whole strings. They reach every port whose RX is on the sender's TX Net when both share a ground Net, both are begun at the same baud rate, the receiver's RX isn't damaged and the TX line idles at a level the receiver reads as HIGH. Each byte arrives 10 bit-times after the last; a read waiting for bytes (`readStringUntil`) is woken when they are in. A receiver keeps 64 bytes, as the Arduino core does. Text typed into the Serial monitor arrives on the board's `Serial` port the same way.
- **I2C.** `Wire.endTransmission()` and `Wire.requestFrom()` are one transaction each. Both lines must idle HIGH (pull-ups present); then every powered device on the same SDA, SCL and ground Nets at the address takes it. A device is a digital block (`i2cDevice`) with an `address` param that may come from a Setting.
- **DHT sensors** answer the board whose Pin is on their DATA Net with their temperature and humidity Stimuli, encoded and decoded as the real 40-bit reply, so a DHT11 reads whole numbers and a DHT22 tenths. Reading sooner than the sensor's interval gives the previous value; no sensor gives `NAN`.
- Boards report why messages were lost (`baud0`, `i2cNoPullups`, `i2cMissing` …) with each sample. Diagnoses use those for the baud rate, missing pull-ups and wrong addresses, and the Circuit alone for TX joined to TX, no common ground, 5 V into a 3.3 V RX, swapped SDA and SCL, and two devices at one address (`src/learning/diagnostics/bus-diagnose.ts`).
- At each instant, boards run after the other digital blocks, so the screens and sensors a board talks to have powered up before its `setup()` runs.
