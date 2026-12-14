<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **board i Pico 2-stil** er den hurtigere efterfølger til boardet i Pico-stil. Det har RP2350-chippen, de samme 40 ben i samme rækkefølge og den samme 3,3 V-logik, så et kredsløb bygget til Pico også virker her. Dets egen LED sidder på GP25.

Den store forskel er, at de fleste GPIO-ben tåler 5 V: Et 5 V-signal fra en sensor kan gå direkte ind i et ben uden at skade det. De analoge ben GP26, GP27 og GP28 gør ikke, så hold 5 V væk fra dem. Det driver stadig sine udgange ved 3,3 V.

Brug det til MicroPython- eller C-projekter, der skal være hurtigere, eller som læser 5 V-sensorer som ekkoet fra en ultralydsafstandssensor.
