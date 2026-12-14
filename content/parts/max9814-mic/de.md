<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Das **MAX9814-Mikrofonmodul** ist ein Mikrofon mit automatischer Verstärkungsregelung (AGC): Bei lauten Tönen dreht es seine eigene Verstärkung herunter und bei leisen herauf, sodass der Ausgang etwa gleich groß bleibt. Das passt gut zum Aufnehmen von Stimmen, macht es aber schlecht darin, laut und leise zu unterscheiden.

Seine Pins sind AR, OUT, GAIN, VDD (2,7–5,5 V) und GND. OUT ruht bei 1,25 V und schwingt höchstens etwa 1 V nach oben oder unten. GAIN legt die größte Verstärkung fest: offen 60 dB, an GND 50 dB, an VDD 40 dB. AR legt fest, wie schnell sich die Verstärkung ändert; lass ihn offen.

Stelle während eines Starts die **Lautstärke** (dB) und die **Tonhöhe** ein; lies OUT an einem analogen Pin wie beim MAX4466.
