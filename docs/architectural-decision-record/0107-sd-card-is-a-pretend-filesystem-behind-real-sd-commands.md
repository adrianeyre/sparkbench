---
status: accepted
---

# The microSD card is a pretend filesystem behind real SD commands

Data loggers write readings to a microSD card, so Programs need the Arduino `SD` library and MicroPython's `sdcard` driver with `os.mount` and `open`. A real card is a block device: the library sends SD commands over SPI and keeps a FAT filesystem in 512-byte blocks. Simulating FAT block by block would be a lot of code that nobody looks at, and its files would be hard to show. Like the pretend network ([ADR-0064](0064-wi-fi-simulated-in-the-browser.md)), the card holds a pretend filesystem that lives in the Run: empty at Run, gone at Reset, and never written to the browser's storage.

## Considered options

- **A real FAT image on a block device.** Rejected: thousands of lines to get right, and the panel would have to read FAT back to list the files.
- **Library calls straight to the filesystem, with no bus.** Rejected: a missing MISO wire, swapped pins or a 3.3 V supply would still work, so the wiring mistakes the part is there to teach would go unseen.

## How it is built (#248)

- The module is a digital block (`sdCard`) and an SPI device on the bus hub ([ADR-0082](0082-spi-and-addressable-led-lines-simulated-message-by-message.md)). It answers the real start-up commands (CMD0, CMD8, ACMD41, CMD58, CMD59, CMD13) with real R1/R7/R3 replies, so a Program that never powers it, leaves MISO off or puts CS on the wrong Pin fails in `SD.begin` or `sdcard.SDCard` as on a real board.
- File operations go over the same bus as one pretend vendor command (CMD56, GEN_CMD) per operation: a write carries the operation and path in a data block, and the result is read back in data blocks. The libraries buffer writes in 512 bytes as the real ones do, so text reaches the card only on `flush`, `close` or a full buffer.
- The filesystem has folders and files, matches names without case as FAT does, and holds up to 1,000,000 bytes. It belongs to the card's logic model, so each Run gets a new, empty one. Taking the card out (the **Card inserted** Stimulus) or losing power makes the card forget it was started, but keeps its files.
- The module has a regulator: VCC below 4.5 V leaves the card silent and reports it, which a Diagnosis explains. Its inputs take 5 V; MISO answers at 3.3 V.
- The card sends its files to the page as `sdCard` messages (at most four a second). The SD card panel lists them, shows their text and downloads one as a file. The `sdCardHolds` check lets Missions look at a file's lines.
- In C, `SD.open` gives a `File` object, so the compiler gained library methods that give an object (`File f = SD.open(...)`) and objects that test true or false (`if (f)`). In MicroPython, `open` is a builtin only on boards that list `os`; it reaches only paths under a mounted card. The Pi-style board doesn't take the module.
