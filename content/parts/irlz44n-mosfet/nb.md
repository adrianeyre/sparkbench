<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**IRLZ44N** er en stor N-kanals MOSFET for tunge laster. Den er en komponent med logikknivå. Det betyr at 5 V fra en pinne på et kort slår den helt på. Når den er på, har den svært lav motstand, så den kan føre mange ampere og holde seg kjølig.

Den kommer i en TO-220-kapsel med en metallflik. Med skriften mot deg og bena ned er bena gate, drain og source. Metallfliken er koblet til drain.

Bruk den til å slå motorer, LED-striper og varmeelementer av og på. Sett den på lavsiden: source til jord, og lasten mellom drain og +. Sett en motstand på 10 kΩ fra gaten til source, og en liten motstand mellom pinnen på kortet og gaten.

En motor eller en reléspole trenger også en diode over seg, for å fange opp støtet når den slår seg av.
