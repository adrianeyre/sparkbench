<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **ISD1820** is a voice recorder on a small board. Hold **REC** HIGH and it records what its microphone hears, for up to 10 seconds. Then a rising edge on **PLAYE** plays the whole message once, and **PLAYL** plays it for as long as it is held HIGH. **FT** (feed-through) sends the microphone straight to the speaker, like a tiny public-address system. The message stays in the chip's memory when the power goes off.

The board has a six-pin header (VCC, GND, REC, PLAYE, PLAYL and FT), the round microphone, three buttons that do the same as the REC, PLAYE and PLAYL pins, a red LED that lights while it records, and two pins for its little 8 Ω speaker. It runs on 3 to 5 V. Each control pin is pulled down inside, so a push button to VCC, or a board's output pin, works it.

On the Bench, what the microphone hears is its **Sound at the microphone** Stimulus: the pitch of the sound in front of it. Move it while REC is held and the recording follows your changes. It suits talking doorbells, greeting cards, toys and spoken reminders.
