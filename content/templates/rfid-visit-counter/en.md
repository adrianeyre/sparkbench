<!-- Template. Words only: the Circuit is in rfid-visit-counter.json. -->

## title

RFID card memory

## summary

An ESP32-style board keeps a count of visits on the card itself: it authenticates with key A, reads block 4, adds one and writes it back.

## run

Press **Run** and open the **Serial monitor**. Hold up the **Card**, take it away (**None**) and hold it up again: the count goes up. The key fob keeps its own count.
